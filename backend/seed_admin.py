"""
Run this once to create the admin user.
Usage: python seed_admin.py
"""
import sys
sys.path.insert(0, '.')

from database import SessionLocal, engine, Base
import models
from auth_utils import hash_password

Base.metadata.create_all(bind=engine)

db = SessionLocal()

existing = db.query(models.User).filter(models.User.email == "admin@nexus.com").first()
if existing:
    print("Admin user already exists.")
else:
    admin = models.User(
        email="admin@nexus.com",
        username="admin",
        hashed_password=hash_password("admin123"),
        full_name="Platform Admin",
        role=models.UserRole.admin,
        is_active=True,
    )
    db.add(admin)
    db.commit()
    print("✅ Admin user created!")
    print("   Email:    admin@nexus.com")
    print("   Password: admin123")

db.close()
