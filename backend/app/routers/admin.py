from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_admin
from app.models.user import User
from app.crud.post import get_posts, get_post_by_id, delete_post
from app.schemas.post import PostStatusUpdate

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users")
def list_users(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            "is_email_verified": user.is_email_verified,
            "created_at": user.created_at,
        }
        for user in users
    ]


@router.get("/posts")
def list_all_posts(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    return get_posts(db, skip=0, limit=1000)


@router.delete("/posts/{post_id}")
def admin_delete_post(
    post_id: str,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    post = get_post_by_id(db, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    delete_post(db, post)
    return {"message": "Post deleted successfully by admin"}


@router.patch("/posts/{post_id}/status")
def admin_update_post_status(
    post_id: str,
    payload: PostStatusUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    post = get_post_by_id(db, post_id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )

    if payload.status_value not in ["draft", "published"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Status must be draft or published",
        )

    post.status = payload.status_value
    db.commit()
    db.refresh(post)
    return {
        "message": "Post status updated",
        "post_id": str(post.id),
        "status": post.status,
    }
