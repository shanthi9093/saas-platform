from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from auth_utils import get_current_user, require_creator
from datetime import datetime, timezone
import models, schemas

router = APIRouter()

@router.get("/creator", response_model=schemas.CreatorDashboard)
def creator_dashboard(
    current_user: models.User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    total_subscribers = db.query(models.Subscription).filter(
        models.Subscription.creator_id == current_user.id,
        models.Subscription.status == models.SubscriptionStatus.active,
    ).count()

    total_revenue = db.query(func.sum(models.Subscription.amount_paid)).filter(
        models.Subscription.creator_id == current_user.id,
        models.Subscription.status == models.SubscriptionStatus.active,
    ).scalar() or 0.0

    content_count = db.query(models.Content).filter(
        models.Content.creator_id == current_user.id,
    ).count()

    recent_subs = db.query(models.Subscription).filter(
        models.Subscription.creator_id == current_user.id,
    ).order_by(models.Subscription.created_at.desc()).limit(5).all()

    recent_content = db.query(models.Content).filter(
        models.Content.creator_id == current_user.id,
    ).order_by(models.Content.created_at.desc()).limit(5).all()

    return {
        "total_subscribers": total_subscribers,
        "total_revenue": total_revenue,
        "content_count": content_count,
        "recent_subscribers": recent_subs,
        "recent_content": recent_content,
    }

@router.get("/user", response_model=schemas.SubscriberDashboard)
def subscriber_dashboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    active_subs = db.query(models.Subscription).filter(
        models.Subscription.subscriber_id == current_user.id,
        models.Subscription.status == models.SubscriptionStatus.active,
        models.Subscription.expiry_date > now,
    ).all()

    subscribed_creator_ids = [s.creator_id for s in active_subs]
    accessible_content = db.query(models.Content).filter(
        models.Content.creator_id.in_(subscribed_creator_ids),
        models.Content.is_published == True,
    ).order_by(models.Content.created_at.desc()).limit(20).all() if subscribed_creator_ids else []

    billing = db.query(models.BillingHistory).filter(
        models.BillingHistory.user_id == current_user.id,
    ).order_by(models.BillingHistory.created_at.desc()).limit(10).all()

    billing_history = [
        {
            "id": b.id,
            "amount": b.amount,
            "description": b.description,
            "created_at": b.created_at.isoformat() if b.created_at else None,
        }
        for b in billing
    ]

    return {
        "active_subscriptions": active_subs,
        "accessible_content": accessible_content,
        "billing_history": billing_history,
    }
