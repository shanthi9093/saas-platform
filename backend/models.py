from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    admin = "admin"
    creator = "creator"
    subscriber = "subscriber"

class SubscriptionStatus(str, enum.Enum):
    active = "active"
    expired = "expired"
    cancelled = "cancelled"
    pending = "pending"

class ContentType(str, enum.Enum):
    text = "text"
    video = "video"
    file = "file"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    role = Column(SAEnum(UserRole), default=UserRole.subscriber, nullable=False)
    is_active = Column(Boolean, default=True)
    is_blocked = Column(Boolean, default=False)
    avatar_url = Column(String)
    bio = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    content = relationship("Content", back_populates="creator", foreign_keys="Content.creator_id")
    subscriptions_as_subscriber = relationship("Subscription", back_populates="subscriber", foreign_keys="Subscription.subscriber_id")
    subscriptions_as_creator = relationship("Subscription", back_populates="creator", foreign_keys="Subscription.creator_id")
    comments = relationship("Comment", back_populates="author")

class Content(Base):
    __tablename__ = "content"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    body = Column(Text)
    content_type = Column(SAEnum(ContentType), default=ContentType.text)
    content_url = Column(String)
    thumbnail_url = Column(String)
    is_premium = Column(Boolean, default=False)
    is_published = Column(Boolean, default=True)
    is_flagged = Column(Boolean, default=False)
    view_count = Column(Integer, default=0)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    creator = relationship("User", back_populates="content", foreign_keys=[creator_id])
    comments = relationship("Comment", back_populates="content", cascade="all, delete-orphan")

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    subscriber_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(SAEnum(SubscriptionStatus), default=SubscriptionStatus.pending)
    start_date = Column(DateTime(timezone=True))
    expiry_date = Column(DateTime(timezone=True))
    stripe_session_id = Column(String, unique=True)
    stripe_subscription_id = Column(String)
    stripe_customer_id = Column(String)
    amount_paid = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    subscriber = relationship("User", back_populates="subscriptions_as_subscriber", foreign_keys=[subscriber_id])
    creator = relationship("User", back_populates="subscriptions_as_creator", foreign_keys=[creator_id])

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    body = Column(Text, nullable=False)
    content_id = Column(Integer, ForeignKey("content.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    content = relationship("Content", back_populates="comments")
    author = relationship("User", back_populates="comments")

class BillingHistory(Base):
    __tablename__ = "billing_history"

    id = Column(Integer, primary_key=True, index=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float, nullable=False)
    currency = Column(String, default="usd")
    stripe_payment_intent = Column(String)
    description = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
