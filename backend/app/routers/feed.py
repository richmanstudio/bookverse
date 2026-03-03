from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.feed_event import FeedEvent
from app.models.follow import Follow
from app.schemas.feed import FeedEventOut, FeedResponse

router = APIRouter(prefix="/api/feed", tags=["feed"])


async def build_feed_event_out(event: FeedEvent, user: User) -> FeedEventOut:
    return FeedEventOut(
        id=event.id,
        user_id=event.user_id,
        event_type=event.event_type.value,
        target_type=event.target_type,
        target_id=event.target_id,
        metadata=event.metadata_,
        created_at=event.created_at.isoformat(),
        user_username=user.username,
        user_display_name=user.display_name,
        user_avatar_url=user.avatar_url,
    )


@router.get("/", response_model=FeedResponse)
async def get_feed(
    cursor: str | None = None,
    limit: int = Query(20, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Get IDs of people current user follows (+ own events)
    following_result = await db.execute(
        select(Follow.following_id).where(Follow.follower_id == current_user.id)
    )
    following_ids = [row for row in following_result.scalars()]
    user_ids = following_ids + [current_user.id]

    query = select(FeedEvent, User).join(User, User.id == FeedEvent.user_id).where(FeedEvent.user_id.in_(user_ids))

    if cursor:
        try:
            cursor_dt = datetime.fromisoformat(cursor)
            query = query.where(FeedEvent.created_at < cursor_dt)
        except ValueError:
            pass

    query = query.order_by(FeedEvent.created_at.desc()).limit(limit + 1)
    result = await db.execute(query)
    rows = result.all()

    has_more = len(rows) > limit
    rows = rows[:limit]

    items = [await build_feed_event_out(event, user) for event, user in rows]
    next_cursor = rows[-1][0].created_at.isoformat() if has_more and rows else None

    return FeedResponse(items=items, next_cursor=next_cursor)


@router.get("/user/{user_id}", response_model=FeedResponse)
async def get_user_feed(
    user_id: str,
    cursor: str | None = None,
    limit: int = Query(20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    query = select(FeedEvent, User).join(User, User.id == FeedEvent.user_id).where(FeedEvent.user_id == user_id)

    if cursor:
        try:
            cursor_dt = datetime.fromisoformat(cursor)
            query = query.where(FeedEvent.created_at < cursor_dt)
        except ValueError:
            pass

    query = query.order_by(FeedEvent.created_at.desc()).limit(limit + 1)
    result = await db.execute(query)
    rows = result.all()

    has_more = len(rows) > limit
    rows = rows[:limit]

    items = [await build_feed_event_out(event, user) for event, user in rows]
    next_cursor = rows[-1][0].created_at.isoformat() if has_more and rows else None

    return FeedResponse(items=items, next_cursor=next_cursor)
