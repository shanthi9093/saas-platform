from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from models import UserRole, SubscriptionStatus, ContentType

# ── Auth Schemas ──────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None
    role: UserRole = UserRole.subscriber

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: "UserOut"

class UserOut(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str]
    role: UserRole
    is_active: bool
    is_blocked: bool
    avatar_url: Optional[str]
    bio: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

# ── Content Schemas ───────────────────────────────────────────
class ContentCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    body: Optional[str] = None
    content_type: ContentType = ContentType.text
    content_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    is_premium: bool = False

class ContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    body: Optional[str] = None
    content_type: Optional[ContentType] = None
    content_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    is_premium: Optional[bool] = None
    is_published: Optional[bool] = None

class ContentOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    body: Optional[str]
    content_type: ContentType
    content_url: Optional[str]
    thumbnail_url: Optional[str]
    is_premium: bool
    is_published: bool
    is_flagged: bool
    view_count: int
    creator_id: int
    creator: Optional[UserOut] = None
    created_at: datetime
    updated_at: Optional[datetime]
    is_locked: Optional[bool] = None

    class Config:
        from_attributes = True

# ── Subscription Schemas ──────────────────────────────────────
class SubscriptionCreate(BaseModel):
    creator_id: int

class SubscriptionOut(BaseModel):
    id: int
    subscriber_id: int
    creator_id: int
    status: SubscriptionStatus
    start_date: Optional[datetime]
    expiry_date: Optional[datetime]
    amount_paid: float
    created_at: datetime
    subscriber: Optional[UserOut] = None
    creator: Optional[UserOut] = None

    class Config:
        from_attributes = True

class CheckoutSessionOut(BaseModel):
    checkout_url: str
    session_id: str

# ── Comment Schemas ───────────────────────────────────────────
class CommentCreate(BaseModel):
    body: str = Field(..., min_length=1, max_length=2000)

class CommentOut(BaseModel):
    id: int
    body: str
    content_id: int
    author_id: int
    author: Optional[UserOut] = None
    created_at: datetime

    class Config:
        from_attributes = True

# ── Dashboard Schemas ─────────────────────────────────────────
class CreatorDashboard(BaseModel):
    total_subscribers: int
    total_revenue: float
    content_count: int
    recent_subscribers: List[SubscriptionOut]
    recent_content: List[ContentOut]

class SubscriberDashboard(BaseModel):
    active_subscriptions: List[SubscriptionOut]
    accessible_content: List[ContentOut]
    billing_history: List[dict]

# ── Admin Schemas ─────────────────────────────────────────────
class AdminSummary(BaseModel):
    total_users: int
    total_creators: int
    total_subscribers: int
    active_subscriptions: int
    total_revenue: float
    content_count: int
    new_users_today: int
    new_users_this_week: int

class RevenueDataPoint(BaseModel):
    date: str
    revenue: float
    subscriptions: int

class UserGrowthDataPoint(BaseModel):
    date: str
    users: int
    creators: int
    subscribers: int

class PaginatedUsers(BaseModel):
    items: List[UserOut]
    total: int
    page: int
    per_page: int

class PaginatedContent(BaseModel):
    items: List[ContentOut]
    total: int
    page: int
    per_page: int

class PaginatedSubscriptions(BaseModel):
    items: List[SubscriptionOut]
    total: int
    page: int
    per_page: int

Token.model_rebuild()
