from sqlalchemy.orm import Session

from app.core.hashing import hash_password
from app.models.user import User


def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: str):
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_verification_token(db: Session, token: str):
    return db.query(User).filter(User.email_verification_token == token).first()


def get_user_by_reset_token(db: Session, token: str):
    return db.query(User).filter(User.reset_password_token == token).first()


def create_user(db: Session, name: str, email: str, password: str, role: str = "user"):
    db_user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role=role,
        is_email_verified=False,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def set_email_verification_token(db: Session, user: User, token: str, expires_at):
    user.email_verification_token = token
    user.email_verification_token_expires_at = expires_at
    db.commit()
    db.refresh(user)
    return user


def verify_user_email(db: Session, user: User):
    user.is_email_verified = True
    user.email_verification_token = None
    user.email_verification_token_expires_at = None
    db.commit()
    db.refresh(user)
    return user


def set_reset_password_token(db: Session, user: User, token: str, expires_at):
    user.reset_password_token = token
    user.reset_password_token_expires_at = expires_at
    db.commit()
    db.refresh(user)
    return user


def reset_user_password(db: Session, user: User, new_password: str):
    user.password_hash = hash_password(new_password)
    user.reset_password_token = None
    user.reset_password_token_expires_at = None
    db.commit()
    db.refresh(user)
    return user