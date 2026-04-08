from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timedelta, timezone
from database import get_db
from auth_utils import get_current_user
from config import settings
import models, schemas
import stripe

stripe.api_key = settings.STRIPE_SECRET_KEY
router = APIRouter()

@router.post("/create-session", response_model=schemas.CheckoutSessionOut)
def create_checkout_session(
    payload: schemas.SubscriptionCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    creator = db.query(models.User).filter(
        models.User.id == payload.creator_id,
        models.User.role == models.UserRole.creator,
    ).first()
    if not creator:
        raise HTTPException(404, "Creator not found")

    existing = db.query(models.Subscription).filter(
        models.Subscription.subscriber_id == current_user.id,
        models.Subscription.creator_id == payload.creator_id,
        models.Subscription.status == models.SubscriptionStatus.active,
        models.Subscription.expiry_date > datetime.now(timezone.utc),
    ).first()
    if existing:
        raise HTTPException(400, "Already subscribed to this creator")

    # Create a pending subscription record
    sub = models.Subscription(
        subscriber_id=current_user.id,
        creator_id=payload.creator_id,
        status=models.SubscriptionStatus.pending,
    )
    db.add(sub)
    db.commit()
    db.refresh(sub)

    try:
        # Use Stripe test mode - if STRIPE_PRICE_ID is placeholder, simulate
        if settings.STRIPE_PRICE_ID == "price_placeholder" or settings.STRIPE_SECRET_KEY == "sk_test_placeholder":
            # Simulate checkout for demo purposes
            return {
                "checkout_url": f"{settings.FRONTEND_URL}/subscription/success?session_id=demo_session_{sub.id}",
                "session_id": f"demo_session_{sub.id}"
            }

        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{"price": settings.STRIPE_PRICE_ID, "quantity": 1}],
            mode="subscription",
            success_url=f"{settings.FRONTEND_URL}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.FRONTEND_URL}/subscription/cancel",
            metadata={
                "subscriber_id": str(current_user.id),
                "creator_id": str(payload.creator_id),
                "subscription_db_id": str(sub.id),
            },
        )
        sub.stripe_session_id = session.id
        db.commit()
        return {"checkout_url": session.url, "session_id": session.id}
    except stripe.StripeError as e:
        raise HTTPException(400, str(e))

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    payload = await request.body()
    try:
        if settings.STRIPE_WEBHOOK_SECRET != "whsec_placeholder":
            event = stripe.Webhook.construct_event(payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET)
        else:
            import json
            event = json.loads(payload)
    except Exception as e:
        raise HTTPException(400, str(e))

    if event["type"] == "checkout.session.completed":
        session_obj = event["data"]["object"]
        meta = session_obj.get("metadata", {})
        sub_db_id = meta.get("subscription_db_id")
        if sub_db_id:
            sub = db.query(models.Subscription).filter(models.Subscription.id == int(sub_db_id)).first()
            if sub:
                sub.status = models.SubscriptionStatus.active
                sub.start_date = datetime.now(timezone.utc)
                sub.expiry_date = datetime.now(timezone.utc) + timedelta(days=30)
                sub.stripe_session_id = session_obj.get("id")
                sub.stripe_customer_id = session_obj.get("customer")
                sub.amount_paid = session_obj.get("amount_total", 0) / 100
                db.add(models.BillingHistory(
                    subscription_id=sub.id,
                    user_id=sub.subscriber_id,
                    amount=sub.amount_paid,
                    stripe_payment_intent=session_obj.get("payment_intent"),
                    description=f"Subscription to creator {sub.creator_id}",
                ))
                db.commit()
    return {"received": True}

@router.post("/activate-demo/{subscription_id}")
def activate_demo_subscription(
    subscription_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Demo endpoint to activate a subscription without real Stripe payment"""
    sub = db.query(models.Subscription).filter(
        models.Subscription.id == subscription_id,
        models.Subscription.subscriber_id == current_user.id,
    ).first()
    if not sub:
        raise HTTPException(404, "Subscription not found")
    sub.status = models.SubscriptionStatus.active
    sub.start_date = datetime.now(timezone.utc)
    sub.expiry_date = datetime.now(timezone.utc) + timedelta(days=30)
    sub.amount_paid = 9.99
    db.add(models.BillingHistory(
        subscription_id=sub.id,
        user_id=sub.subscriber_id,
        amount=9.99,
        description=f"Demo subscription to creator {sub.creator_id}",
    ))
    db.commit()
    db.refresh(sub)
    return sub

@router.get("/status", response_model=list[schemas.SubscriptionOut])
def get_subscription_status(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subs = db.query(models.Subscription).filter(
        models.Subscription.subscriber_id == current_user.id,
    ).all()
    now = datetime.now(timezone.utc)
    for sub in subs:
        if sub.expiry_date and sub.expiry_date < now and sub.status == models.SubscriptionStatus.active:
            sub.status = models.SubscriptionStatus.expired
    db.commit()
    return subs
