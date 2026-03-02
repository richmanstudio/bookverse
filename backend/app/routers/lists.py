from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.book import Book
from app.models.book_list import BookList, ListBook
from app.schemas.list import CreateListRequest, UpdateListRequest, ListOut, ListDetailOut, AddBookToListRequest, ReorderBooksRequest
from app.services.feed import create_feed_event
from app.models.feed_event import FeedEventType

router = APIRouter(prefix="/api/lists", tags=["lists"])


def build_list_out(lst: BookList, books_count: int, user_username: str) -> ListOut:
    return ListOut(
        id=lst.id,
        user_id=lst.user_id,
        title=lst.title,
        description=lst.description,
        is_public=lst.is_public,
        followers_count=lst.followers_count,
        books_count=books_count,
        created_at=lst.created_at.isoformat(),
        user_username=user_username,
    )


@router.post("/", response_model=ListOut, status_code=201)
async def create_list(
    data: CreateListRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    lst = BookList(
        user_id=current_user.id,
        title=data.title,
        description=data.description,
        is_public=data.is_public,
    )
    db.add(lst)
    await db.flush()

    await create_feed_event(
        db, current_user.id, FeedEventType.created_list,
        target_type="list", target_id=lst.id,
        metadata={"list_title": lst.title},
    )
    return build_list_out(lst, 0, current_user.username)


@router.get("/")
async def get_lists(
    user_id: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * limit
    target_user_id = user_id or (current_user.id if current_user else None)
    if not target_user_id:
        return []

    result = await db.execute(
        select(BookList).where(BookList.user_id == target_user_id)
        .order_by(BookList.created_at.desc()).offset(offset).limit(limit)
    )
    lists = result.scalars().all()

    user_result = await db.execute(select(User).where(User.id == target_user_id))
    user = user_result.scalar_one_or_none()
    username = user.username if user else ""

    output = []
    for lst in lists:
        count_result = await db.execute(
            select(func.count()).where(ListBook.list_id == lst.id)
        )
        count = count_result.scalar() or 0
        output.append(build_list_out(lst, count, username))
    return output


@router.get("/{list_id}", response_model=ListDetailOut)
async def get_list(
    list_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst:
        raise HTTPException(status_code=404, detail="List not found")

    user_result = await db.execute(select(User).where(User.id == lst.user_id))
    user = user_result.scalar_one_or_none()

    books_result = await db.execute(
        select(Book, ListBook).join(ListBook, ListBook.book_id == Book.id)
        .where(ListBook.list_id == list_id)
        .order_by(ListBook.position)
    )
    books_rows = books_result.all()

    from app.schemas.book import BookOut
    books = [
        BookOut(
            id=b.id, google_book_id=b.google_book_id, title=b.title, author=b.author,
            cover_url=b.cover_url, isbn=b.isbn, year=b.year, pages=b.pages,
            genre=b.genre, description=b.description, avg_rating=b.avg_rating, ratings_count=b.ratings_count,
        )
        for b, lb in books_rows
    ]

    return ListDetailOut(
        id=lst.id, user_id=lst.user_id, title=lst.title, description=lst.description,
        is_public=lst.is_public, followers_count=lst.followers_count,
        created_at=lst.created_at.isoformat(),
        user_username=user.username if user else "",
        books=books,
    )


@router.patch("/{list_id}", response_model=ListOut)
async def update_list(
    list_id: str,
    data: UpdateListRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst:
        raise HTTPException(status_code=404, detail="Not found")
    if lst.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    if data.title is not None:
        lst.title = data.title
    if data.description is not None:
        lst.description = data.description
    if data.is_public is not None:
        lst.is_public = data.is_public
    await db.flush()

    count_result = await db.execute(select(func.count()).where(ListBook.list_id == lst.id))
    count = count_result.scalar() or 0
    return build_list_out(lst, count, current_user.username)


@router.delete("/{list_id}")
async def delete_list(
    list_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst:
        raise HTTPException(status_code=404, detail="Not found")
    if lst.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.delete(lst)
    await db.flush()
    return {"message": "Deleted"}


@router.post("/{list_id}/books", status_code=201)
async def add_book_to_list(
    list_id: str,
    data: AddBookToListRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst or lst.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    existing = await db.execute(
        select(ListBook).where(ListBook.list_id == list_id, ListBook.book_id == data.book_id)
    )
    if existing.scalar_one_or_none():
        return {"message": "Already in list"}

    count_result = await db.execute(select(func.count()).where(ListBook.list_id == list_id))
    position = count_result.scalar() or 0

    lb = ListBook(list_id=list_id, book_id=data.book_id, position=position)
    db.add(lb)
    await db.flush()
    return {"message": "Added"}


@router.delete("/{list_id}/books/{book_id}")
async def remove_book_from_list(
    list_id: str,
    book_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst or lst.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    result = await db.execute(
        select(ListBook).where(ListBook.list_id == list_id, ListBook.book_id == book_id)
    )
    lb = result.scalar_one_or_none()
    if lb:
        await db.delete(lb)
        await db.flush()
    return {"message": "Removed"}


@router.patch("/{list_id}/books/reorder")
async def reorder_books(
    list_id: str,
    data: ReorderBooksRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BookList).where(BookList.id == list_id))
    lst = result.scalar_one_or_none()
    if not lst or lst.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    for i, book_id in enumerate(data.book_ids):
        result = await db.execute(
            select(ListBook).where(ListBook.list_id == list_id, ListBook.book_id == book_id)
        )
        lb = result.scalar_one_or_none()
        if lb:
            lb.position = i
    await db.flush()
    return {"message": "Reordered"}
