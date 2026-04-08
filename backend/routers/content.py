from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from auth_utils import get_current_user, require_creator
import models, schemas
from datetime import datetime, timezone

router = APIRouter()

def check_subscription_access(user: models.User, creator_id: int, db: Session) -> bool:
    if user.role in (models.UserRole.admin, models.UserRole.creator):
        if user.role == models.UserRole.creator and user.id == creator_id:
            return True
        if user.role == models.UserRole.admin:
            return True
    sub = db.query(models.Subscription).filter(
        models.Subscription.subscriber_id == user.id,
        models.Subscription.creator_id == creator_id,
        models.Subscription.status == models.SubscriptionStatus.active,
        models.Subscription.expiry_date > datetime.now(timezone.utc),
    ).first()
    return sub is not None

@router.post("", response_model=schemas.ContentOut, status_code=201)
def create_content(
    payload: schemas.ContentCreate,
    current_user: models.User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = models.Content(**payload.model_dump(), creator_id=current_user.id)
    db.add(content)
    db.commit()
    db.refresh(content)
    return content

@router.get("", response_model=List[schemas.ContentOut])
def list_content(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    creator_id: Optional[int] = None,
    is_premium: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(lambda: None),
):
    q = db.query(models.Content).filter(
        models.Content.is_published == True,
        models.Content.is_flagged == False,
    )
    if creator_id:
        q = q.filter(models.Content.creator_id == creator_id)
    if is_premium is not None:
        q = q.filter(models.Content.is_premium == is_premium)
    if search:
        q = q.filter(models.Content.title.ilike(f"%{search}%"))
    items = q.order_by(models.Content.created_at.desc()).offset(skip).limit(limit).all()
    return items

@router.get("/{content_id}", response_model=schemas.ContentOut)
def get_content(
    content_id: int,
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(
        models.Content.id == content_id,
        models.Content.is_published == True,
    ).first()
    if not content:
        raise HTTPException(404, "Content not found")
    content.view_count += 1
    db.commit()
    db.refresh(content)
    return content

@router.get("/{content_id}/access", response_model=schemas.ContentOut)
def get_content_with_access(
    content_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    content = db.query(models.Content).filter(
        models.Content.id == content_id,
        models.Content.is_published == True,
    ).first()
    if not content:
        raise HTTPException(404, "Content not found")
    if content.is_premium:
        has_access = check_subscription_access(current_user, content.creator_id, db)
        if not has_access:
            raise HTTPException(403, "Premium content - subscription required")
    content.view_count += 1
    db.commit()
    db.refresh(content)
    return content

@router.put("/{content_id}", response_model=schemas.ContentOut)
def update_content(
    content_id: int,
    payload: schemas.ContentUpdate,
    current_user: models.User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(models.Content.id == content_id).first()
    if not content:
        raise HTTPException(404, "Content not found")
    if content.creator_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(403, "Not authorized")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(content, field, value)
    db.commit()
    db.refresh(content)
    return content

@router.delete("/{content_id}", status_code=204)
def delete_content(
    content_id: int,
    current_user: models.User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(models.Content.id == content_id).first()
    if not content:
        raise HTTPException(404, "Content not found")
    if content.creator_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(403, "Not authorized")
    db.delete(content)
    db.commit()
