from pydantic import BaseModel


class CreateQuoteRequest(BaseModel):
    book_id: str
    content: str
    page_number: int | None = None


class QuoteOut(BaseModel):
    id: str
    user_id: str
    book_id: str
    content: str
    page_number: int | None
    likes_count: int
    created_at: str
    user_username: str = ""
    user_display_name: str = ""
    user_avatar_url: str | None = None
    book_title: str = ""
    book_cover_url: str | None = None
    is_liked: bool = False

    model_config = {"from_attributes": True}
