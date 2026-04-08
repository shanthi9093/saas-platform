from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from typing import Optional, List
from datetime import datetime, timedelta, timezone
from database import get_db
from auth_utils import require_admin
import models, schemas

router = APIRouter()

# ── Analytics ─────────────────────────────────────────────────
@router.get("/analytics/summary", response_model=schemas.AdminSummary)
def admin_summary(
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=7)

    total_users = db.query(models.User).count()
    total_creators = db.query(models.User).filter(models.User.role == models.UserRole.creator).count()
    total_subscribers = db.query(models.User).filter(models.User.role == models.UserRole.subscriber).count()
    active_subs = db.query(models.Subscription).filter(
        models.Subscription.status == models.SubscriptionStatus.active,
        models.Subscription.expiry_date > now,
    ).count()
    total_revenue = db.query(func.sum(models.Subscription.amount_paid)).scalar() or 0.0
    content_count = db.query(models.Content).count()
    new_today = db.query(models.User).filter(models.User.created_at >= today_start).count()
    new_week = db.query(models.User).filter(models.User.created_at >= week_start).count()

    return {
        "total_users": total_users,
        "total_creators": total_creators,
        "total_subscribers": total_subscribers,
        "active_subscriptions": active_subs,
        "total_revenue": total_revenue,
        "content_count": content_count,
        "new_users_today": new_today,
        "new_users_this_week": new_week,
    }

@router.get("/analytics/revenue")
def revenue_analytics(
    days: int = Query(30, ge=7, le=365),
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    results = db.query(
        func.date(models.Subscription.start_date).label("date"),
        func.sum(models.Subscription.amount_paid).label("revenue"),
        func.count(models.Subscription.id).label("subscriptions"),
    ).filter(
        models.Subscription.start_date >= since,
        models.Subscription.status == models.SubscriptionStatus.active,
    ).group_by(func.date(models.Subscription.start_date)).order_by("date").all()

    return [
        {"date": str(r.date), "revenue": float(r.revenue or 0), "subscriptions": r.subscriptions}
        for r in results
    ]

@router.get("/analytics/users")
def user_growth_analytics(
    days: int = Query(30, ge=7, le=365),
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    results = db.query(
        func.date(models.User.created_at).label("date"),
        func.count(models.User.id).label("users"),
        func.sum(func.cast(models.User.role == models.UserRole.creator, models.Integer if hasattr(models, 'Integer') else func.count(models.User.id))).label("creators"),
    ).filter(models.User.created_at >= since).group_by(func.date(models.User.created_at)).order_by("date").all()

    return [
        {"date": str(r.date), "users": r.users}
        for r in results
    ]

@router.get("/analytics/subscriptions")
def subscription_analytics(
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    active = db.query(models.Subscription).filter(
        models.Subscription.status == models.SubscriptionStatus.active,
        models.Subscription.expiry_date > now,
    ).count()
    expired = db.query(models.Subscription).filter(
        models.Subscription.status == models.SubscriptionStatus.expired,
    ).count()
    pending = db.query(models.Subscription).filter(
        models.Subscription.status == models.SubscriptionStatus.pending,
    ).count()
    cancelled = db.query(models.Subscription).filter(
        models.Subscription.status == models.SubscriptionStatus.cancelled,
    ).count()
    return {"active": active, "expired": expired, "pending": pending, "cancelled": cancelled}

# ── User Management ────────────────────────────────────────────
@router.get("/users", response_model=schemas.PaginatedUsers)
def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    role: Optional[str] = None,
    search: Optional[str] = None,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(models.User)
    if role:
        q = q.filter(models.User.role == role)
    if search:
        q = q.filter(
            (models.User.username.ilike(f"%{search}%")) |
            (models.User.email.ilike(f"%{search}%"))
        )
    total = q.count()
    items = q.order_by(models.User.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return {"items": items, "total": total, "page": page, "per_page": per_page}

@router.patch("/users/{user_id}/block")
def toggle_block_user(
    user_id: int,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.role == models.UserRole.admin:
        raise HTTPException(400, "Cannot block admin users")
    user.is_blocked = not user.is_blocked
    db.commit()
    return {"message": f"User {'blocked' if user.is_blocked else 'unblocked'}", "is_blocked": user.is_blocked}

@router.delete("/users/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    if user.role == models.UserRole.admin:
        raise HTTPException(400, "Cannot delete admin users")
    db.delete(user)
    db.commit()

# ── Content Moderation ─────────────────────────────────────────
@router.get("/content", response_model=schemas.PaginatedContent)
def list_all_content(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    is_flagged: Optional[bool] = None,
    search: Optional[str] = None,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(models.Content)
    if is_flagged is not None:
        q = q.filter(models.Content.is_flagged == is_flagged)
    if search:
        q = q.filter(models.Content.title.ilike(f"%{search}%"))
    total = q.count()
    items = q.order_by(models.Content.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return {"items": items, "total": total, "page": page, "per_page": per_page}

@router.patch("/content/{content_id}/flag")
def flag_content(
    content_id: int,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(models.Content.id == content_id).first()
    if not content:
        raise HTTPException(404, "Content not found")
    content.is_flagged = not content.is_flagged
    db.commit()
    return {"message": f"Content {'flagged' if content.is_flagged else 'unflagged'}", "is_flagged": content.is_flagged}

@router.delete("/content/{content_id}", status_code=204)
def admin_delete_content(
    content_id: int,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(models.Content.id == content_id).first()
    if not content:
        raise HTTPException(404, "Content not found")
    db.delete(content)
    db.commit()

# ── Subscription Monitoring ────────────────────────────────────
@router.get("/subscriptions", response_model=schemas.PaginatedSubscriptions)
def list_all_subscriptions(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(models.Subscription)
    if status:
        q = q.filter(models.Subscription.status == status)
    total = q.count()
    items = q.order_by(models.Subscription.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return {"items": items, "total": total, "page": page, "per_page": per_page}

# ── Seed Data ──────────────────────────────────────────────────
@router.post("/seed", status_code=201)
def seed_demo_data(
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Seed demo data for testing"""
    from auth_utils import hash_password
    from datetime import timedelta, timezone

    now = datetime.now(timezone.utc)

    # Create creators
    creators = []
    for i in range(1, 4):
        existing = db.query(models.User).filter(models.User.username == f"creator{i}").first()
        if not existing:
            c = models.User(
                email=f"creator{i}@demo.com",
                username=f"creator{i}",
                hashed_password=hash_password("password123"),
                full_name=f"Demo Creator {i}",
                role=models.UserRole.creator,
                bio=f"I create amazing premium content. Creator #{i}",
            )
            db.add(c)
            creators.append(c)

    db.flush()

    # Refresh to get IDs
    all_creators = db.query(models.User).filter(models.User.role == models.UserRole.creator).all()

    # Create content
    for creator in all_creators:
        existing_count = db.query(models.Content).filter(models.Content.creator_id == creator.id).count()
        if existing_count == 0:
            for j in range(1, 6):
                c = models.Content(
                    title=f"{'Premium' if j % 2 == 0 else 'Free'} Content {j} by {creator.username}",
                    description=f"This is content {j} from {creator.full_name}",
                    body=f"Full content body for post {j}. " * 10,
                    is_premium=(j % 2 == 0),
                    creator_id=creator.id,
                )
                db.add(c)

    # Create subscribers
    subscribers = []
    for i in range(1, 6):
        existing = db.query(models.User).filter(models.User.username == f"subscriber{i}").first()
        if not existing:
            s = models.User(
                email=f"subscriber{i}@demo.com",
                username=f"subscriber{i}",
                hashed_password=hash_password("password123"),
                full_name=f"Demo Subscriber {i}",
                role=models.UserRole.subscriber,
            )
            db.add(s)
            subscribers.append(s)

    db.flush()
    all_subscribers = db.query(models.User).filter(models.User.role == models.UserRole.subscriber).all()

    # Create subscriptions
    for sub_user in all_subscribers[:3]:
        for creator in all_creators[:2]:
            existing = db.query(models.Subscription).filter(
                models.Subscription.subscriber_id == sub_user.id,
                models.Subscription.creator_id == creator.id,
            ).first()
            if not existing:
                days_ago = (hash(sub_user.id + creator.id) % 25) + 1
                sub = models.Subscription(
                    subscriber_id=sub_user.id,
                    creator_id=creator.id,
                    status=models.SubscriptionStatus.active,
                    start_date=now - timedelta(days=days_ago),
                    expiry_date=now + timedelta(days=30 - days_ago),
                    amount_paid=9.99,
                    stripe_session_id=f"demo_session_{sub_user.id}_{creator.id}",
                )
                db.add(sub)
                db.add(models.BillingHistory(
                    subscription_id=None,
                    user_id=sub_user.id,
                    amount=9.99,
                    description=f"Subscription to {creator.username}",
                ))

    db.commit()
    return {"message": "Demo data seeded successfully"}
