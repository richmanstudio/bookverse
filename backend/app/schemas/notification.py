from pydantic import BaseModel


class NotificationOut(BaseModel):
    id: str
    type: str
    content: str
    is_read: bool
    link: str | None
    created_at: str

    model_config = {"from_attributes": True}


class NotificationsResponse(BaseModel):
    items: list[NotificationOut]
    unread_count: int
