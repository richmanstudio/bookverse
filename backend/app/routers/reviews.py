from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.book import Book
from app.models.review import Review
from app.models.like import Like, LikeTargetType
from app.models.notification import Notification
from app.schemas.review import CreateReviewRequest, ReviewOut
from app.services.feed import create_feed_event
from app.services.badges import check_and_award_badges
from app.models.feed_event import FeedEventType

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


def build_review_out(review: Review, user: User, book: Book, is_liked: bool = False) -> ReviewOut:
    return ReviewOut(
        id=review.id,
        user_id=review.user_id,
        book_id=review.book_id,
        content=review.content,
        rating=review.rating,
        likes_count=review.likes_count,
        created_at=review.created_at.isoformat(),
        user_username=user.username,
        user_display_name=user.display_name,
        user_avatar_url=user.avatar_url,
        book_title=book.title,
        book_cover_url=book.cover_url,
        is_liked=is_liked,
    )


@router.post("/", response_model=ReviewOut, status_code=201)
async def create_review(
    data: CreateReviewRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    book_result = await db.execute(select(Book).where(Book.id == data.book_id))
    book = book_result.scalar_one_or_none()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    review = Review(
        user_id=current_user.id,
        book_id=data.book_id,
        content=data.content,
        rating=data.rating,
    )
    db.add(review)
    await db.flush()

    await create_feed_event(
        db, current_user.id, FeedEventType.wrote_review,
        target_type="review", target_id=review.id,
        metadata={"book_title": book.title, "cover_url": book.cover_url, "book_id": book.id, "rating": data.rating},
    )
    await check_and_award_badges(db, current_user.id)

    return build_review_out(review, current_user, book)


@router.get("/")
async def list_reviews(
    book_id: str | None = None,
    user_id: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    offset = (page - 1) * limit
    query = select(Review, User, Book).join(User, User.id == Review.user_id).join(Book, Book.id == Review.book_id)
    if book_id:
        query = query.where(Review.book_id == book_id)
    if user_id:
        query = query.where(Review.user_id == user_id)
    query = query.order_by(Review.created_at.desc()).offset(offset).limit(limit)

    result = await db.execute(query)
    rows = result.all()

    liked_ids = set()
    if current_user:
        like_result = await db.execute(
            select(Like.target_id).where(
                Like.user_id == current_user.id,
                Like.target_type == LikeTargetType.review,
                Like.target_id.in_([r.id for r, u, b in rows]),
            )
        )
        liked_ids = set(like_result.scalars())

    return [build_review_out(r, u, b, r.id in liked_ids) for r, u, b in rows]


@router.delete("/{review_id}")
async def delete_review(
    review_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Review).where(Review.id == review_id))
    review = result.scalar_one_or_none()
    if not review:
        raise HTTPException(status_code=404, detail="Not found")
    if review.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.delete(review)
    await db.flush()
    return {"message": "Deleted"}


@router.post("/{review_id}/like", status_code=201)
async def like_review(
    review_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    review_result = await db.execute(select(Review).where(Review.id == review_id))
    review = review_result.scalar_one_or_none()
    if not review:
        raise HTTPException(status_code=404, detail="Not found")

    existing = await db.execute(
        select(Like).where(Like.user_id == current_user.id, Like.target_type == LikeTargetType.review, Like.target_id == review_id)
    )
    if existing.scalar_one_or_none():
        return {"message": "Already liked"}

    like = Like(user_id=current_user.id, target_type=LikeTargetType.review, target_id=review_id)
    db.add(like)
    review.likes_count += 1

    if review.user_id != current_user.id:
        notif = Notification(
            user_id=review.user_id,
            type="review_liked",
            content=f"{current_user.display_name} оценил вашу рецензию",
            link=f"/book/{review.book_id}",
        )
        db.add(notif)

    await db.flush()
    return {"message": "Liked", "likes_count": review.likes_count}


@router.delete("/{review_id}/like")
async def unlike_review(
    review_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Like).where(Like.user_id == current_user.id, Like.target_type == LikeTargetType.review, Like.target_id == review_id)
    )
    like = result.scalar_one_or_none()
    if like:
        await db.delete(like)
        review_result = await db.execute(select(Review).where(Review.id == review_id))
        review = review_result.scalar_one_or_none()
        if review and review.likes_count > 0:
            review.likes_count -= 1
        await db.flush()
    return {"message": "Unliked"}
