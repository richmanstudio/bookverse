from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.book import Book
from app.models.quote import Quote
from app.models.like import Like, LikeTargetType
from app.models.notification import Notification
from app.schemas.quote import CreateQuoteRequest, QuoteOut
from app.services.feed import create_feed_event
from app.services.badges import check_and_award_badges
from app.models.feed_event import FeedEventType

router = APIRouter(prefix="/api/quotes", tags=["quotes"])


def build_quote_out(quote: Quote, user: User, book: Book, is_liked: bool = False) -> QuoteOut:
    return QuoteOut(
        id=quote.id,
        user_id=quote.user_id,
        book_id=quote.book_id,
        content=quote.content,
        page_number=quote.page_number,
        likes_count=quote.likes_count,
        created_at=quote.created_at.isoformat(),
        user_username=user.username,
        user_display_name=user.display_name,
        user_avatar_url=user.avatar_url,
        book_title=book.title,
        book_cover_url=book.cover_url,
        is_liked=is_liked,
    )


@router.post("/", response_model=QuoteOut, status_code=201)
async def create_quote(
    data: CreateQuoteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    book_result = await db.execute(select(Book).where(Book.id == data.book_id))
    book = book_result.scalar_one_or_none()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    quote = Quote(
        user_id=current_user.id,
        book_id=data.book_id,
        content=data.content,
        page_number=data.page_number,
    )
    db.add(quote)
    await db.flush()

    await create_feed_event(
        db, current_user.id, FeedEventType.added_quote,
        target_type="quote", target_id=quote.id,
        metadata={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id, "quote_preview": data.content[:100]},
    )
    await check_and_award_badges(db, current_user.id)
    return build_quote_out(quote, current_user, book)


@router.get("/")
async def list_quotes(
    book_id: str | None = None,
    user_id: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    offset = (page - 1) * limit
    query = select(Quote, User, Book).join(User, User.id == Quote.user_id).join(Book, Book.id == Quote.book_id)
    if book_id:
        query = query.where(Quote.book_id == book_id)
    if user_id:
        query = query.where(Quote.user_id == user_id)
    query = query.order_by(Quote.created_at.desc()).offset(offset).limit(limit)

    result = await db.execute(query)
    rows = result.all()

    liked_ids = set()
    if current_user:
        like_result = await db.execute(
            select(Like.target_id).where(
                Like.user_id == current_user.id,
                Like.target_type == LikeTargetType.quote,
                Like.target_id.in_([q.id for q, u, b in rows]),
            )
        )
        liked_ids = set(like_result.scalars())

    return [build_quote_out(q, u, b, q.id in liked_ids) for q, u, b in rows]


@router.delete("/{quote_id}")
async def delete_quote(
    quote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Quote).where(Quote.id == quote_id))
    quote = result.scalar_one_or_none()
    if not quote:
        raise HTTPException(status_code=404, detail="Not found")
    if quote.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.delete(quote)
    await db.flush()
    return {"message": "Deleted"}


@router.post("/{quote_id}/like", status_code=201)
async def like_quote(
    quote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    quote_result = await db.execute(select(Quote).where(Quote.id == quote_id))
    quote = quote_result.scalar_one_or_none()
    if not quote:
        raise HTTPException(status_code=404, detail="Not found")

    existing = await db.execute(
        select(Like).where(Like.user_id == current_user.id, Like.target_type == LikeTargetType.quote, Like.target_id == quote_id)
    )
    if existing.scalar_one_or_none():
        return {"message": "Already liked"}

    like = Like(user_id=current_user.id, target_type=LikeTargetType.quote, target_id=quote_id)
    db.add(like)
    quote.likes_count += 1

    if quote.user_id != current_user.id:
        notif = Notification(
            user_id=quote.user_id,
            type="quote_liked",
            content=f"{current_user.display_name} оценил вашу цитату",
            link=f"/book/{quote.book_id}",
        )
        db.add(notif)

    await db.flush()
    return {"message": "Liked", "likes_count": quote.likes_count}


@router.delete("/{quote_id}/like")
async def unlike_quote(
    quote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Like).where(Like.user_id == current_user.id, Like.target_type == LikeTargetType.quote, Like.target_id == quote_id)
    )
    like = result.scalar_one_or_none()
    if like:
        await db.delete(like)
        quote_result = await db.execute(select(Quote).where(Quote.id == quote_id))
        quote = quote_result.scalar_one_or_none()
        if quote and quote.likes_count > 0:
            quote.likes_count -= 1
        await db.flush()
    return {"message": "Unliked"}
