from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.comment import Comment, CommentTargetType
from app.models.notification import Notification
from app.models.review import Review
from app.models.quote import Quote
from pydantic import BaseModel

router = APIRouter(prefix="/api/comments", tags=["comments"])


class CreateCommentRequest(BaseModel):
    target_type: str
    target_id: str
    content: str


@router.post("/", status_code=201)
async def create_comment(
    data: CreateCommentRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    target_type = CommentTargetType(data.target_type)
    comment = Comment(
        user_id=current_user.id,
        target_type=target_type,
        target_id=data.target_id,
        content=data.content,
    )
    db.add(comment)

    # Notify target owner
    target_owner_id = None
    if target_type == CommentTargetType.review:
        result = await db.execute(select(Review).where(Review.id == data.target_id))
        target = result.scalar_one_or_none()
        if target:
            target_owner_id = target.user_id
    elif target_type == CommentTargetType.quote:
        result = await db.execute(select(Quote).where(Quote.id == data.target_id))
        target = result.scalar_one_or_none()
        if target:
            target_owner_id = target.user_id

    if target_owner_id and target_owner_id != current_user.id:
        notif = Notification(
            user_id=target_owner_id,
            type="comment_received",
            content=f"{current_user.display_name} прокомментировал вашу запись",
        )
        db.add(notif)

    await db.flush()
    return {
        "id": comment.id,
        "user_id": comment.user_id,
        "target_type": comment.target_type.value,
        "target_id": comment.target_id,
        "content": comment.content,
        "created_at": comment.created_at.isoformat(),
        "user_username": current_user.username,
        "user_display_name": current_user.display_name,
        "user_avatar_url": current_user.avatar_url,
    }


@router.get("/")
async def list_comments(
    target_type: str = Query(...),
    target_id: str = Query(...),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * limit
    t_type = CommentTargetType(target_type)
    result = await db.execute(
        select(Comment, User).join(User, User.id == Comment.user_id)
        .where(Comment.target_type == t_type, Comment.target_id == target_id)
        .order_by(Comment.created_at.asc())
        .offset(offset).limit(limit)
    )
    rows = result.all()
    return [
        {
            "id": c.id, "user_id": c.user_id, "target_type": c.target_type.value,
            "target_id": c.target_id, "content": c.content,
            "created_at": c.created_at.isoformat(),
            "user_username": u.username, "user_display_name": u.display_name,
            "user_avatar_url": u.avatar_url,
        }
        for c, u in rows
    ]


@router.delete("/{comment_id}")
async def delete_comment(
    comment_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Comment).where(Comment.id == comment_id))
    comment = result.scalar_one_or_none()
    if not comment:
        raise HTTPException(status_code=404, detail="Not found")
    if comment.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.delete(comment)
    await db.flush()
    return {"message": "Deleted"}
