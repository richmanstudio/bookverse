from pydantic import BaseModel


class FeedEventOut(BaseModel):
    id: str
    user_id: str
    event_type: str
    target_type: str | None
    target_id: str | None
    metadata: dict | None
    created_at: str
    user_username: str = ""
    user_display_name: str = ""
    user_avatar_url: str | None = None

    model_config = {"from_attributes": True}


class FeedResponse(BaseModel):
    items: list[FeedEventOut]
    next_cursor: str | None
