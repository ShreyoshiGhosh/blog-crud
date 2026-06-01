from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.post import Post
from app.models.user import User
from app.crud.user import get_user_by_id


def slugify(title: str) -> str:
    return (
        title.strip()
        .lower()
        .replace(" ", "-")
        .replace("/", "-")
    )


def make_unique_slug(db: Session, title: str) -> str:
    base_slug = slugify(title)
    slug = base_slug
    counter = 1

    while db.query(Post).filter(Post.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    return slug


def create_post(db: Session, author_id: str, data):
    slug = make_unique_slug(db, data.title)

    post = Post(
        title=data.title,
        slug=slug,
        summary=data.summary,
        content=data.content,
        cover_image_url=data.cover_image_url,
        read_time_minutes=data.read_time_minutes or 3,
        status=data.status or "draft",
        category=data.category,
        featured=data.featured or False,
        author_id=author_id,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


def get_post_by_id(db: Session, post_id: str):
    return db.query(Post).filter(Post.id == post_id).first()


def get_post_by_slug(db: Session, slug: str):
    return db.query(Post).filter(Post.slug == slug).first()


def get_posts(db: Session, skip: int = 0, limit: int = 20):
    return (
        db.query(Post)
        .order_by(Post.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_published_posts(db: Session, skip: int = 0, limit: int = 20):
    return (
        db.query(Post)
        .filter(Post.status == "published")
        .order_by(Post.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_posts_by_author(db: Session, author_id: str):
    return (
        db.query(Post)
        .filter(Post.author_id == author_id)
        .order_by(Post.created_at.desc())
        .all()
    )


def update_post(db: Session, post: Post, data):
    for field, value in data.model_dump(exclude_unset=True).items():
        if field == "title" and value:
            post.slug = make_unique_slug(db, value)
        setattr(post, field, value)

    db.commit()
    db.refresh(post)
    return post


def delete_post(db: Session, post: Post):
    db.delete(post)
    db.commit()