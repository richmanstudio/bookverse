from sqlalchemy.ext.asyncio import AsyncSession
from app.models.feed_event import FeedEvent, FeedEventType


async def create_feed_event(
    db: AsyncSession,
    user_id: str,
    event_type: FeedEventType,
    target_type: str | None = None,
    target_id: str | None = None,
    metadata: dict | None = None,
) -> FeedEvent:
    event = FeedEvent(
        user_id=user_id,
        event_type=event_type,
        target_type=target_type,
        target_id=target_id,
        metadata_=metadata,
    )
    db.add(event)
    await db.flush()
    return event
