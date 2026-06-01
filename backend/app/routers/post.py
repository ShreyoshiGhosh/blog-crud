from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user, get_current_admin
from app.crud.post import (
    create_post,
    get_post_by_id,
    get_posts,
    get_published_posts,
    get_posts_by_author,
    update_post,
    delete_post,
)
from app.schemas.post import PostCreate, PostUpdate, PostResponse

router = APIRouter(prefix="/posts", tags=["Posts"])


@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_new_post(
    payload: PostCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_post(db, current_user.id, payload)


@router.get("", response_model=list[PostResponse])
def list_posts(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    if current_user.role == "admin":
        return get_posts(db, skip=skip, limit=limit)

    published = get_published_posts(db, skip=skip, limit=limit)
    own_posts = get_posts_by_author(db, str(current_user.id))

    merged = {str(post.id): post for post in published}
    for post in own_posts:
        merged[str(post.id)] = post

    return list(merged.values())


@router.get("/public", response_model=list[PostResponse])
def list_public_posts(db: Session = Depends(get_db), skip: int = 0, limit: int = 20):
    return get_published_posts(db, skip=skip, limit=limit)


@router.get("/{post_id}", response_model=PostResponse)
def get_single_post(
    post_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    post = get_post_by_id(db, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    if post.status == "published":
        return post

    if current_user.role == "admin" or str(post.author_id) == str(current_user.id):
        return post

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to view this post")


@router.put("/{post_id}", response_model=PostResponse)
def edit_post(
    post_id: str,
    payload: PostUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    post = get_post_by_id(db, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    is_owner = str(post.author_id) == str(current_user.id)
    is_admin = current_user.role == "admin"

    if not is_owner and not is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to edit this post")

    return update_post(db, post, payload)


@router.delete("/{post_id}")
def remove_post(
    post_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    post = get_post_by_id(db, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    is_owner = str(post.author_id) == str(current_user.id)
    is_admin = current_user.role == "admin"

    if not is_owner and not is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to delete this post")

    delete_post(db, post)
    return {"message": "Post deleted successfully"}