from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import date, datetime, timezone
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.book import Book
from app.models.user_book import UserBook, ShelfType
from app.models.review import Review
from app.models.quote import Quote
from app.schemas.book import AddToShelfRequest, UpdateShelfRequest, UserBookOut, BookOut
from app.services.google_books import search_google_books
from app.services.feed import create_feed_event
from app.services.badges import check_and_award_badges
from app.models.feed_event import FeedEventType

router = APIRouter(prefix="/api/books", tags=["books"])


def book_to_out(book: Book) -> BookOut:
    return BookOut(
        id=book.id,
        google_book_id=book.google_book_id,
        title=book.title,
        author=book.author,
        cover_url=book.cover_url,
        isbn=book.isbn,
        year=book.year,
        pages=book.pages,
        genre=book.genre,
        description=book.description,
        avg_rating=book.avg_rating,
        ratings_count=book.ratings_count,
    )


def userbook_to_out(ub: UserBook, book: Book) -> UserBookOut:
    return UserBookOut(
        id=ub.id,
        book=book_to_out(book),
        shelf=ub.shelf.value,
        rating=ub.rating,
        started_at=ub.started_at.isoformat() if ub.started_at else None,
        finished_at=ub.finished_at.isoformat() if ub.finished_at else None,
        created_at=ub.created_at.isoformat(),
    )


@router.get("/search")
async def search_books(
    q: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
):
    results = await search_google_books(q)
    return results


@router.post("/shelf", status_code=201)
async def add_to_shelf(
    data: AddToShelfRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Get or create book
    result = await db.execute(select(Book).where(Book.google_book_id == data.google_book_id))
    book = result.scalar_one_or_none()

    if not book:
        gbd = data.google_book_data
        book = Book(
            google_book_id=gbd.google_book_id,
            title=gbd.title,
            author=gbd.author,
            cover_url=gbd.cover_url,
            isbn=gbd.isbn,
            year=gbd.year,
            pages=gbd.pages,
            genre=gbd.genre,
            description=gbd.description,
        )
        db.add(book)
        await db.flush()

    # Check if already on shelf
    existing = await db.execute(
        select(UserBook).where(UserBook.user_id == current_user.id, UserBook.book_id == book.id)
    )
    ub = existing.scalar_one_or_none()

    shelf_enum = ShelfType(data.shelf)

    if ub:
        ub.shelf = shelf_enum
        if shelf_enum == ShelfType.reading and not ub.started_at:
            ub.started_at = date.today()
        if shelf_enum == ShelfType.finished and not ub.finished_at:
            ub.finished_at = date.today()
    else:
        ub = UserBook(
            user_id=current_user.id,
            book_id=book.id,
            shelf=shelf_enum,
            started_at=date.today() if shelf_enum == ShelfType.reading else None,
            finished_at=date.today() if shelf_enum == ShelfType.finished else None,
        )
        db.add(ub)

    await db.flush()

    # Create feed event
    event_type = None
    if shelf_enum == ShelfType.reading:
        event_type = FeedEventType.started_reading
    elif shelf_enum == ShelfType.finished:
        event_type = FeedEventType.finished_book
    if event_type:
        await create_feed_event(
            db, current_user.id, event_type,
            target_type="book", target_id=book.id,
            metadata={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id},
        )

    if shelf_enum == ShelfType.finished:
        await check_and_award_badges(db, current_user.id)

    return userbook_to_out(ub, book)


@router.patch("/shelf/{user_book_id}")
async def update_shelf(
    user_book_id: str,
    data: UpdateShelfRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(UserBook).where(UserBook.id == user_book_id, UserBook.user_id == current_user.id)
    )
    ub = result.scalar_one_or_none()
    if not ub:
        raise HTTPException(status_code=404, detail="Not found")

    book_result = await db.execute(select(Book).where(Book.id == ub.book_id))
    book = book_result.scalar_one()

    if data.shelf is not None:
        new_shelf = ShelfType(data.shelf)
        if new_shelf == ShelfType.reading and not ub.started_at:
            ub.started_at = date.today()
        if new_shelf == ShelfType.finished and not ub.finished_at:
            ub.finished_at = date.today()
        ub.shelf = new_shelf

    if data.rating is not None:
        ub.rating = data.rating
        # Recalculate book avg rating
        ratings_result = await db.execute(
            select(func.avg(UserBook.rating), func.count(UserBook.rating))
            .where(UserBook.book_id == book.id, UserBook.rating.isnot(None))
        )
        avg, cnt = ratings_result.one()
        book.avg_rating = float(avg or 0)
        book.ratings_count = int(cnt or 0)

    if data.started_at:
        ub.started_at = date.fromisoformat(data.started_at)
    if data.finished_at:
        ub.finished_at = date.fromisoformat(data.finished_at)

    await db.flush()

    if ub.shelf == ShelfType.finished:
        await check_and_award_badges(db, current_user.id)

    return userbook_to_out(ub, book)


@router.delete("/shelf/{user_book_id}")
async def remove_from_shelf(
    user_book_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(UserBook).where(UserBook.id == user_book_id, UserBook.user_id == current_user.id)
    )
    ub = result.scalar_one_or_none()
    if not ub:
        raise HTTPException(status_code=404, detail="Not found")
    await db.delete(ub)
    await db.flush()
    return {"message": "Removed"}


@router.get("/shelf")
async def get_my_shelf(
    shelf: list[str] = Query(default=["want", "reading", "finished"]),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    shelf_enums = [ShelfType(s) for s in shelf]
    result = await db.execute(
        select(UserBook, Book).join(Book, Book.id == UserBook.book_id)
        .where(UserBook.user_id == current_user.id, UserBook.shelf.in_(shelf_enums))
        .order_by(UserBook.created_at.desc())
    )
    rows = result.all()
    return [userbook_to_out(ub, book) for ub, book in rows]


@router.get("/user/{user_id}/shelf")
async def get_user_shelf(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    result = await db.execute(
        select(UserBook, Book).join(Book, Book.id == UserBook.book_id)
        .where(UserBook.user_id == user_id)
        .order_by(UserBook.created_at.desc())
    )
    rows = result.all()
    return [userbook_to_out(ub, book) for ub, book in rows]


@router.get("/{book_id}", response_model=BookOut)
async def get_book(
    book_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    result = await db.execute(select(Book).where(Book.id == book_id))
    book = result.scalar_one_or_none()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book_to_out(book)


@router.get("/{book_id}/reviews")
async def get_book_reviews(
    book_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(Review, User).join(User, User.id == Review.user_id)
        .where(Review.book_id == book_id)
        .order_by(Review.created_at.desc())
        .offset(offset).limit(limit)
    )
    rows = result.all()
    return [
        {
            "id": r.id, "user_id": r.user_id, "book_id": r.book_id,
            "content": r.content, "rating": r.rating, "likes_count": r.likes_count,
            "created_at": r.created_at.isoformat(),
            "user_username": u.username, "user_display_name": u.display_name,
            "user_avatar_url": u.avatar_url,
        }
        for r, u in rows
    ]


@router.get("/{book_id}/quotes")
async def get_book_quotes(
    book_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(Quote, User).join(User, User.id == Quote.user_id)
        .where(Quote.book_id == book_id)
        .order_by(Quote.created_at.desc())
        .offset(offset).limit(limit)
    )
    rows = result.all()
    return [
        {
            "id": q.id, "user_id": q.user_id, "book_id": q.book_id,
            "content": q.content, "page_number": q.page_number, "likes_count": q.likes_count,
            "created_at": q.created_at.isoformat(),
            "user_username": u.username, "user_display_name": u.display_name,
            "user_avatar_url": u.avatar_url,
        }
        for q, u in rows
    ]


@router.get("/{book_id}/readers")
async def get_book_readers(
    book_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(User, UserBook).join(UserBook, UserBook.user_id == User.id)
        .where(UserBook.book_id == book_id)
        .offset(offset).limit(limit)
    )
    rows = result.all()
    return [
        {
            "user_id": u.id, "username": u.username,
            "display_name": u.display_name, "avatar_url": u.avatar_url,
            "shelf": ub.shelf.value, "rating": ub.rating,
        }
        for u, ub in rows
    ]
