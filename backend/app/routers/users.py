from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.follow import Follow
from app.models.user_book import UserBook, ShelfType
from app.models.notification import Notification
from app.schemas.user import UserPublic, UpdateProfileRequest
from app.schemas.auth import UserOut

router = APIRouter(prefix="/api/users", tags=["users"])


async def build_user_public(db: AsyncSession, user: User, current_user: User | None) -> UserPublic:
    followers_result = await db.execute(
        select(func.count()).where(Follow.following_id == user.id)
    )
    followers_count = followers_result.scalar() or 0

    following_result = await db.execute(
        select(func.count()).where(Follow.follower_id == user.id)
    )
    following_count = following_result.scalar() or 0

    books_result = await db.execute(
        select(func.count()).where(UserBook.user_id == user.id, UserBook.shelf == ShelfType.finished)
    )
    books_finished = books_result.scalar() or 0

    is_following = False
    if current_user and current_user.id != user.id:
        follow_result = await db.execute(
            select(Follow).where(Follow.follower_id == current_user.id, Follow.following_id == user.id)
        )
        is_following = follow_result.scalar_one_or_none() is not None

    return UserPublic(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
        bio=user.bio,
        avatar_url=user.avatar_url,
        level=user.level,
        created_at=user.created_at.isoformat(),
        followers_count=followers_count,
        following_count=following_count,
        books_finished=books_finished,
        is_following=is_following,
    )


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.from_orm_user(current_user)


@router.patch("/me", response_model=UserOut)
async def update_profile(
    data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if data.bio is not None:
        current_user.bio = data.bio
    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url
    if data.first_name is not None:
        current_user.first_name = data.first_name
    if data.last_name is not None:
        current_user.last_name = data.last_name
    await db.flush()
    return UserOut.from_orm_user(current_user)


@router.get("/{username}", response_model=UserPublic)
async def get_profile(
    username: str,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    result = await db.execute(select(User).where(User.username == username.lower()))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return await build_user_public(db, user, current_user)


@router.post("/{user_id}/follow", status_code=201)
async def follow_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot follow yourself")

    target_result = await db.execute(select(User).where(User.id == user_id))
    target = target_result.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    existing = await db.execute(
        select(Follow).where(Follow.follower_id == current_user.id, Follow.following_id == user_id)
    )
    if existing.scalar_one_or_none():
        return {"message": "Already following"}

    follow = Follow(follower_id=current_user.id, following_id=user_id)
    db.add(follow)

    notif = Notification(
        user_id=user_id,
        type="new_follower",
        content=f"{current_user.display_name} подписался на вас",
        link=f"/profile/{current_user.username}",
    )
    db.add(notif)
    await db.flush()
    return {"message": "Followed"}


@router.delete("/{user_id}/follow")
async def unfollow_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Follow).where(Follow.follower_id == current_user.id, Follow.following_id == user_id)
    )
    follow = result.scalar_one_or_none()
    if follow:
        await db.delete(follow)
        await db.flush()
    return {"message": "Unfollowed"}


@router.get("/{user_id}/followers")
async def get_followers(
    user_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(User).join(Follow, Follow.follower_id == User.id)
        .where(Follow.following_id == user_id)
        .offset(offset).limit(limit)
    )
    users = result.scalars().all()
    return [await build_user_public(db, u, current_user) for u in users]


@router.get("/{user_id}/following")
async def get_following(
    user_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(User).join(Follow, Follow.following_id == User.id)
        .where(Follow.follower_id == user_id)
        .offset(offset).limit(limit)
    )
    users = result.scalars().all()
    return [await build_user_public(db, u, current_user) for u in users]
