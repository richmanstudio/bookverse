from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone
from app.models.badge import Badge, UserBadge
from app.models.user_book import UserBook, ShelfType
from app.models.review import Review
from app.models.quote import Quote
from app.models.book_list import BookList
from app.models.notification import Notification
from app.models.feed_event import FeedEvent, FeedEventType


async def check_and_award_badges(db: AsyncSession, user_id: str) -> list[Badge]:
    # Get current counts
    finished_count_result = await db.execute(
        select(func.count()).where(UserBook.user_id == user_id, UserBook.shelf == ShelfType.finished)
    )
    finished_count = finished_count_result.scalar() or 0

    reviews_count_result = await db.execute(
        select(func.count()).where(Review.user_id == user_id)
    )
    reviews_count = reviews_count_result.scalar() or 0

    quotes_count_result = await db.execute(
        select(func.count()).where(Quote.user_id == user_id)
    )
    quotes_count = quotes_count_result.scalar() or 0

    lists_count_result = await db.execute(
        select(func.count()).where(BookList.user_id == user_id)
    )
    lists_count = lists_count_result.scalar() or 0

    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    last_30_result = await db.execute(
        select(func.count()).where(
            UserBook.user_id == user_id,
            UserBook.shelf == ShelfType.finished,
            UserBook.finished_at >= thirty_days_ago.date(),
        )
    )
    finished_last_30 = last_30_result.scalar() or 0

    current_values = {
        "finished_count": finished_count,
        "reviews_count": reviews_count,
        "quotes_count": quotes_count,
        "lists_count": lists_count,
        "finished_last_30_days": finished_last_30,
    }

    # Get all badges
    badges_result = await db.execute(select(Badge))
    all_badges = badges_result.scalars().all()

    # Get user's existing badges
    existing_result = await db.execute(
        select(UserBadge.badge_id).where(UserBadge.user_id == user_id)
    )
    existing_badge_ids = {row for row in existing_result.scalars()}

    newly_earned = []
    for badge in all_badges:
        if badge.id in existing_badge_ids:
            continue
        current_val = current_values.get(badge.criteria_type, 0)
        if current_val >= badge.criteria_value:
            user_badge = UserBadge(user_id=user_id, badge_id=badge.id)
            db.add(user_badge)

            notification = Notification(
                user_id=user_id,
                type="badge_earned",
                content=f"Вы заработали бейдж: {badge.icon} {badge.name}",
                link=f"/profile",
            )
            db.add(notification)

            feed_event = FeedEvent(
                user_id=user_id,
                event_type=FeedEventType.earned_badge,
                target_type="badge",
                target_id=badge.id,
                metadata_={"badge_name": badge.name, "badge_icon": badge.icon},
            )
            db.add(feed_event)

            newly_earned.append(badge)

    if newly_earned:
        await db.flush()

    return newly_earned
