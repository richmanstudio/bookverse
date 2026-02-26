from pydantic import BaseModel
from app.schemas.book import BookOut


class CreateListRequest(BaseModel):
    title: str
    description: str | None = None
    is_public: bool = True


class UpdateListRequest(BaseModel):
    title: str | None = None
    description: str | None = None
    is_public: bool | None = None


class ListOut(BaseModel):
    id: str
    user_id: str
    title: str
    description: str | None
    is_public: bool
    followers_count: int
    books_count: int = 0
    created_at: str
    user_username: str = ""

    model_config = {"from_attributes": True}


class ListDetailOut(BaseModel):
    id: str
    user_id: str
    title: str
    description: str | None
    is_public: bool
    followers_count: int
    created_at: str
    user_username: str = ""
    books: list[BookOut] = []

    model_config = {"from_attributes": True}


class AddBookToListRequest(BaseModel):
    book_id: str


class ReorderBooksRequest(BaseModel):
    book_ids: list[str]
