# Nexus — Subscription-Based Content Platform

A full-stack SaaS application with Admin Dashboard built with **FastAPI + React + Stripe**.

---

## Architecture

```
saas-platform/
├── backend/          ← FastAPI, SQLAlchemy, Stripe
│   ├── main.py
│   ├── models.py     ← DB models (User, Content, Subscription, Comment, BillingHistory)
│   ├── schemas.py    ← Pydantic request/response schemas
│   ├── auth_utils.py ← JWT, bcrypt, RBAC decorators
│   ├── config.py     ← Pydantic settings from .env
│   ├── database.py   ← SQLAlchemy engine + session
│   ├── seed_admin.py ← One-time admin seeder
│   └── routers/
│       ├── auth.py           ← POST /auth/register, login, GET /auth/me
│       ├── content.py        ← CRUD /content + access gating
│       ├── subscriptions.py  ← Stripe checkout + webhook
│       ├── dashboard.py      ← Creator & subscriber dashboards
│       ├── admin.py          ← Full admin analytics + management
│       └── comments.py       ← Content comments
│
└── frontend/         ← React + Vite + Recharts
    └── src/
        ├── App.jsx             ← All routes
        ├── api/client.js       ← Axios instance + all API calls
        ├── store/authStore.js  ← Zustand auth state
        ├── components/
        │   ├── ui/index.jsx    ← Button, Card, Table, StatCard, Modal, etc.
        │   └── layout/         ← AppLayout (sidebar) + ProtectedRoute
        └── pages/
            ├── LandingPage.jsx
            ├── auth/           ← Login, Register
            ├── admin/          ← Dashboard, Users, Content, Subscriptions
            ├── creator/        ← Dashboard, Content list, Content form
            ├── subscriber/     ← Dashboard, Subscriptions
            └── content/        ← Browse, Detail, Subscription success/cancel
```

---

## Modules Implemented

| Module | Status |
|--------|--------|
| 1. Auth & RBAC (Admin/Creator/Subscriber) | ✅ |
| 2. Content Management (CRUD, free/premium) | ✅ |
| 3. Stripe Subscription (checkout, webhook, demo mode) | ✅ |
| 4. Access Control (middleware, lock UI, subscribe CTA) | ✅ |
| 5. Creator & Subscriber Dashboards | ✅ |
| 6. Admin Dashboard (analytics, charts, user/content/sub mgmt) | ✅ |
| 7. Comments & Engagement | ✅ |

---

## Quick Start

### 1. Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set SECRET_KEY (32+ chars), Stripe keys if available

# Create admin user
python seed_admin.py

# Start server
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

App: http://localhost:5173

---

## Demo Accounts

After running `seed_admin.py` and using the `/admin/seed` endpoint (or clicking "Seed Demo Data" in the admin dashboard):

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nexus.com | admin123 |
| Creator | creator1@demo.com | password123 |
| Creator | creator2@demo.com | password123 |
| Subscriber | subscriber1@demo.com | password123 |
| Subscriber | subscriber2@demo.com | password123 |

Or use the **Demo accounts** quick-fill buttons on the login page.

---

## API Reference

### Auth
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Bearer |
| PUT | /auth/me | Bearer |

### Content
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | /content | Public |
| POST | /content | Creator |
| GET | /content/{id} | Public |
| GET | /content/{id}/access | Bearer (checks sub) |
| PUT | /content/{id} | Creator (owner) |
| DELETE | /content/{id} | Creator (owner) |

### Subscriptions
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | /subscriptions/create-session | Bearer |
| POST | /subscriptions/webhook | Stripe |
| GET | /subscriptions/status | Bearer |
| POST | /subscriptions/activate-demo/{id} | Bearer |

### Dashboard
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | /dashboard/creator | Creator |
| GET | /dashboard/user | Bearer |

### Admin
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | /admin/analytics/summary | Admin |
| GET | /admin/analytics/revenue | Admin |
| GET | /admin/analytics/users | Admin |
| GET | /admin/analytics/subscriptions | Admin |
| GET | /admin/users | Admin |
| PATCH | /admin/users/{id}/block | Admin |
| DELETE | /admin/users/{id} | Admin |
| GET | /admin/content | Admin |
| PATCH | /admin/content/{id}/flag | Admin |
| DELETE | /admin/content/{id} | Admin |
| GET | /admin/subscriptions | Admin |
| POST | /admin/seed | Admin |

### Comments
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | /content/{id}/comments | Bearer |
| GET | /content/{id}/comments | Public |

---

## Stripe Integration

### Test Mode (Demo)
By default, if `STRIPE_SECRET_KEY` is not set, the platform runs in **demo mode**:
- Checkout returns a fake URL with the subscription ID embedded
- The frontend detects demo mode and auto-activates the subscription
- No real charges are made

### Real Stripe
1. Get your keys from https://dashboard.stripe.com/test/apikeys
2. Create a Product + recurring Price in Stripe dashboard
3. Set up webhook endpoint: `POST /subscriptions/webhook`
4. Update `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_PRICE_ID=price_...
   ```
5. Test card: `4242 4242 4242 4242`, any future expiry, any CVV

---

## RBAC Rules

```
Admin    → full access to all routes + admin panel
Creator  → CRUD own content, view own dashboard
Subscriber → browse content, subscribe, comment
```

Premium content access:
- Free content → all users (even unauthenticated)
- Premium content → authenticated users with active subscription to that creator
- Expired subscriptions → access blocked, subscribe CTA shown

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | FastAPI 0.111 |
| ORM | SQLAlchemy 2.0 |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Payments | Stripe Python SDK |
| Frontend | React 18 + Vite |
| State | Zustand |
| HTTP | Axios |
| Charts | Recharts |
| Routing | React Router v6 |
| Fonts | Syne + DM Sans (Google Fonts) |

---

## Production Checklist

- [ ] Set `DATABASE_URL` to PostgreSQL connection string
- [ ] Set strong random `SECRET_KEY` (32+ chars)
- [ ] Set real Stripe API keys
- [ ] Configure webhook endpoint in Stripe dashboard
- [ ] Set `FRONTEND_URL` to your production domain
- [ ] Enable HTTPS
- [ ] Run `alembic` migrations instead of `create_all`
- [ ] Add rate limiting (slowapi)
- [ ] Add Redis caching for analytics endpoints
- [ ] Set up email notifications (subscription expiry, new content)
