from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone, date
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.user_book import UserBook, ShelfType
from app.models.book import Book
from app.models.review import Review
from app.models.quote import Quote
from app.schemas.stats import StatsOut, GenreCount, AuthorCount, MonthCount, ActivityDay
from app.schemas.book import BookOut
from app.services.recommendations import get_recommendations

router = APIRouter(prefix="/api/stats", tags=["stats"])


async def compute_stats(db: AsyncSession, user_id: str) -> StatsOut:
    now = datetime.now(timezone.utc)
    this_year = now.year
    this_month = now.month

    # Books finished this year
    year_result = await db.execute(
        select(func.count()).select_from(UserBook).where(
            UserBook.user_id == user_id,
            UserBook.shelf == ShelfType.finished,
            func.extract("year", UserBook.finished_at) == this_year,
        )
    )
    books_this_year = year_result.scalar() or 0

    # Books finished this month
    month_result = await db.execute(
        select(func.count()).select_from(UserBook).where(
            UserBook.user_id == user_id,
            UserBook.shelf == ShelfType.finished,
            func.extract("year", UserBook.finished_at) == this_year,
            func.extract("month", UserBook.finished_at) == this_month,
        )
    )
    books_this_month = month_result.scalar() or 0

    # Total pages
    pages_result = await db.execute(
        select(func.coalesce(func.sum(Book.pages), 0))
        .join(UserBook, UserBook.book_id == Book.id)
        .where(UserBook.user_id == user_id, UserBook.shelf == ShelfType.finished)
    )
    total_pages = int(pages_result.scalar() or 0)

    # Avg rating
    avg_result = await db.execute(
        select(func.coalesce(func.avg(UserBook.rating), 0.0))
        .where(UserBook.user_id == user_id, UserBook.rating.isnot(None))
    )
    avg_rating = float(avg_result.scalar() or 0.0)

    # Reviews count
    reviews_result = await db.execute(select(func.count()).where(Review.user_id == user_id))
    reviews_count = reviews_result.scalar() or 0

    # Quotes count
    quotes_result = await db.execute(select(func.count()).where(Quote.user_id == user_id))
    quotes_count = quotes_result.scalar() or 0

    # Top genres
    genres_result = await db.execute(
        select(Book.genre, func.count().label("cnt"))
        .join(UserBook, UserBook.book_id == Book.id)
        .where(UserBook.user_id == user_id, UserBook.shelf == ShelfType.finished, Book.genre.isnot(None))
        .group_by(Book.genre).order_by(func.count().desc()).limit(5)
    )
    top_genres = [GenreCount(genre=row[0], count=row[1]) for row in genres_result]

    # Top authors
    authors_result = await db.execute(
        select(Book.author, func.count().label("cnt"))
        .join(UserBook, UserBook.book_id == Book.id)
        .where(UserBook.user_id == user_id, UserBook.shelf == ShelfType.finished)
        .group_by(Book.author).order_by(func.count().desc()).limit(5)
    )
    top_authors = [AuthorCount(author=row[0], count=row[1]) for row in authors_result]

    # Monthly breakdown (last 12 months)
    monthly_result = await db.execute(
        select(
            func.extract("year", UserBook.finished_at).label("year"),
            func.extract("month", UserBook.finished_at).label("month"),
            func.count().label("cnt"),
        )
        .where(
            UserBook.user_id == user_id,
            UserBook.shelf == ShelfType.finished,
            UserBook.finished_at.isnot(None),
        )
        .group_by("year", "month")
        .order_by("year", "month")
    )
    monthly_breakdown = [
        MonthCount(year=int(row[0]), month=int(row[1]), count=row[2])
        for row in monthly_result
    ]

    # Activity grid (365 days)
    year_ago = (now - timedelta(days=365)).date()
    activity_result = await db.execute(
        select(UserBook.finished_at, func.count().label("cnt"))
        .where(
            UserBook.user_id == user_id,
            UserBook.shelf == ShelfType.finished,
            UserBook.finished_at >= year_ago,
        )
        .group_by(UserBook.finished_at)
    )
    activity_dict = {row[0].isoformat(): row[1] for row in activity_result if row[0]}

    activity_grid = []
    for i in range(365):
        d = (now - timedelta(days=364 - i)).date()
        activity_grid.append(ActivityDay(date=d.isoformat(), count=activity_dict.get(d.isoformat(), 0)))

    return StatsOut(
        books_finished_this_year=books_this_year,
        books_finished_this_month=books_this_month,
        total_pages=total_pages,
        avg_rating=round(avg_rating, 2),
        reviews_count=reviews_count,
        quotes_count=quotes_count,
        top_genres=top_genres,
        top_authors=top_authors,
        monthly_breakdown=monthly_breakdown,
        activity_grid=activity_grid,
    )


@router.get("/recommendations")
async def get_recs(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    books = await get_recommendations(db, current_user.id)
    return [
        BookOut(
            id=b.id, google_book_id=b.google_book_id, title=b.title, author=b.author,
            cover_url=b.cover_url, isbn=b.isbn, year=b.year, pages=b.pages,
            genre=b.genre, description=b.description, avg_rating=b.avg_rating, ratings_count=b.ratings_count,
        )
        for b in books
    ]


@router.get("/", response_model=StatsOut)
async def get_my_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await compute_stats(db, current_user.id)


@router.get("/{username}", response_model=StatsOut)
async def get_user_stats(
    username: str,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    user_result = await db.execute(select(User).where(User.username == username.lower()))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return await compute_stats(db, user.id)
