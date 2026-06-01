from sqlalchemy import Column, String, Boolean, DateTime, func
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.db.session import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="user")
    is_active = Column(Boolean, default=True, nullable=False)
    is_email_verified = Column(Boolean, default=False, nullable=False)
    email_verification_token = Column(String, nullable=True)
    email_verification_token_expires_at = Column(DateTime(timezone=True), nullable=True)
    reset_password_token = Column(String, nullable=True)
    reset_password_token_expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)



# create table public.users (
#   id uuid not null default gen_random_uuid (),
#   name text not null,
#   email text not null,
#   password_hash text not null,
#   role text not null default 'user'::text,
#   is_active boolean not null default true,
#   created_at timestamp with time zone not null default now(),
#   updated_at timestamp with time zone not null default now(),
#   is_email_verified boolean not null default false,
#   email_verification_token text null,
#   email_verification_token_expires_at timestamp with time zone null,
#   reset_password_token text null,
#   reset_password_token_expires_at timestamp with time zone null,
#   constraint users_pkey primary key (id),
#   constraint users_email_key unique (email),
#   constraint users_role_check check ((role = any (array['user'::text, 'admin'::text])))
# ) TABLESPACE pg_default;