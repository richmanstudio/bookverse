from pydantic import BaseModel


class GenreCount(BaseModel):
    genre: str
    count: int


class AuthorCount(BaseModel):
    author: str
    count: int


class MonthCount(BaseModel):
    month: int
    year: int
    count: int


class ActivityDay(BaseModel):
    date: str
    count: int


class StatsOut(BaseModel):
    books_finished_this_year: int
    books_finished_this_month: int
    total_pages: int
    avg_rating: float
    reviews_count: int
    quotes_count: int
    top_genres: list[GenreCount]
    top_authors: list[AuthorCount]
    monthly_breakdown: list[MonthCount]
    activity_grid: list[ActivityDay]
