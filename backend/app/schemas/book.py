from pydantic import BaseModel


class BookOut(BaseModel):
    id: str
    google_book_id: str | None
    title: str
    author: str
    cover_url: str | None
    isbn: str | None
    year: int | None
    pages: int | None
    genre: str | None
    description: str | None
    avg_rating: float
    ratings_count: int

    model_config = {"from_attributes": True}


class GoogleBookData(BaseModel):
    google_book_id: str
    title: str
    author: str
    cover_url: str | None = None
    isbn: str | None = None
    year: int | None = None
    pages: int | None = None
    genre: str | None = None
    description: str | None = None


class AddToShelfRequest(BaseModel):
    google_book_id: str
    shelf: str
    google_book_data: GoogleBookData


class UpdateShelfRequest(BaseModel):
    shelf: str | None = None
    rating: int | None = None
    started_at: str | None = None
    finished_at: str | None = None


class UserBookOut(BaseModel):
    id: str
    book: BookOut
    shelf: str
    rating: int | None
    started_at: str | None
    finished_at: str | None
    created_at: str

    model_config = {"from_attributes": True}
