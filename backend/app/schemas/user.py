from pydantic import BaseModel


class UserPublic(BaseModel):
    id: str
    username: str
    display_name: str
    bio: str | None
    avatar_url: str | None
    level: int
    created_at: str
    followers_count: int = 0
    following_count: int = 0
    books_finished: int = 0
    is_following: bool = False

    model_config = {"from_attributes": True}


class UpdateProfileRequest(BaseModel):
    bio: str | None = None
    avatar_url: str | None = None
    first_name: str | None = None
    last_name: str | None = None
