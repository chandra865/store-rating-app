# RateStore — Store Rating Platform

A full-stack web application for submitting and managing store ratings.

**Stack:** NestJS · PostgreSQL · TypeORM · ReactJS · TypeScript · Docker

---

## Features

### Roles & Capabilities

| Feature | Admin | Normal User | Store Owner |
|---|---|---|---|
| Dashboard with stats | ✅ | — | ✅ |
| Browse & search stores | ✅ | ✅ | — |
| Submit/modify ratings (1–5) | — | ✅ | — |
| Add users & stores | ✅ | — | — |
| View all users with filters | ✅ | — | — |
| View user detail + rating | ✅ | — | — |
| View all stores with ratings | ✅ | — | — |
| View own store's ratings | — | — | ✅ |
| Update password | ✅ | ✅ | ✅ |
| Sortable tables | ✅ | ✅ | ✅ |

---

## Project Structure

```
store-rating-app/
├── backend/                   # NestJS API
│   ├── src/
│   │   ├── auth/              # JWT auth, guards, strategies
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── roles.guard.ts
│   │   │   └── dto/
│   │   ├── users/             # User entity + CRUD
│   │   ├── stores/            # Store entity + CRUD
│   │   ├── ratings/           # Rating entity + submit/update
│   │   ├── admin/             # Admin-only endpoints
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   └── seed.ts            # Initial admin seed
│   ├── Dockerfile
│   ├── nest-cli.json
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/                  # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx     # Sidebar navigation
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── StarRating.tsx
│   │   │   └── SortableTable.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.tsx
│   │   │   │   ├── AdminUsers.tsx
│   │   │   │   ├── AdminUserDetail.tsx
│   │   │   │   ├── AdminStores.tsx
│   │   │   │   ├── AddUser.tsx
│   │   │   │   └── AddStore.tsx
│   │   │   ├── user/
│   │   │   │   └── StoresList.tsx
│   │   │   ├── owner/
│   │   │   │   └── OwnerDashboard.tsx
│   │   │   └── shared/
│   │   │       └── ProfilePage.tsx
│   │   ├── utils/
│   │   │   ├── api.ts         # Axios instance with JWT interceptor
│   │   │   └── validation.ts  # Shared field validators
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
│
└── docker-compose.yml
```

---

## Database Schema

```
users
  id          UUID PK
  name        VARCHAR(60)
  email       VARCHAR UNIQUE
  password    VARCHAR (bcrypt hashed)
  address     VARCHAR(400)
  role        ENUM(admin, user, store_owner)
  createdAt   TIMESTAMP
  updatedAt   TIMESTAMP

stores
  id          UUID PK
  name        VARCHAR(60)
  email       VARCHAR UNIQUE
  address     VARCHAR(400)
  ownerId     UUID FK → users.id (nullable)
  createdAt   TIMESTAMP
  updatedAt   TIMESTAMP

ratings
  id          UUID PK
  value       INTEGER (1–5)
  userId      UUID FK → users.id
  storeId     UUID FK → stores.id
  UNIQUE(userId, storeId)        ← one rating per user per store
  createdAt   TIMESTAMP
  updatedAt   TIMESTAMP
```

---

## API Endpoints

### Auth
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new normal user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| PUT | `/api/auth/update-password` | Any auth | Change own password |

### Admin
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Stats (users, stores, ratings) |
| GET | `/api/admin/users` | Admin | List users with filters & sort |
| POST | `/api/admin/users` | Admin | Create user (any role) |
| GET | `/api/admin/stores` | Admin | List stores with filters & sort |
| POST | `/api/admin/stores` | Admin | Create store |

### Users
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/users` | Admin | All users with filters |
| GET | `/api/users/:id` | Admin | User detail (+ rating if owner) |

### Stores
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/stores` | Any auth | List stores (with user's rating) |
| GET | `/api/stores/my-store` | Store Owner | Own store with all ratings |
| GET | `/api/stores/:id` | Any auth | Store detail |

### Ratings
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/ratings/stores/:storeId` | Normal User | Submit or update rating |

---

## Getting Started

### Option 1 — Docker Compose (recommended)

```bash
git clone <repo>
cd store-rating-app
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api
- PostgreSQL: localhost:5432

### Option 2 — Manual / Local Development

#### Prerequisites
- Node.js 18+
- PostgreSQL 14+

#### 1. Create database
```sql
CREATE DATABASE store_rating;
```

#### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials and JWT secret
npm install
npm run start:dev
```

#### 3. Seed initial admin (first time only)
```bash
cd backend
npx ts-node src/seed.ts
```

#### 4. Frontend setup
```bash
cd frontend
npm install
npm start
```

---

## Default Admin Credentials

After running the seed:

```
Email:    admin@ratestore.com
Password: Admin@123
```

> ⚠️ Change the password immediately after first login in production.

---

## Form Validation Rules

| Field | Rule |
|---|---|
| Name | Min 20 chars, Max 60 chars |
| Email | Standard email format |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special character |
| Address | Max 400 chars |

Password special characters: `! @ # $ % ^ & * ( ) _ + - = [ ] { } ; ' : " \ | , . < > / ?`

---

## Environment Variables

### Backend (`.env`)
```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=store_rating
JWT_SECRET=your-very-secret-jwt-key-change-this
FRONTEND_URL=http://localhost:3000
```

---

## Design Decisions

- **Single JWT auth** — one `/login` endpoint for all roles; role is embedded in the token payload.
- **TypeORM `synchronize: true`** — auto-creates tables in dev. Set to `false` and use migrations in production.
- **Unique constraint** on `(userId, storeId)` in ratings — upsert pattern (find existing → update value, or create new).
- **Store Owner assignment** — when Admin creates a store with an `ownerId`, the referenced user's role is automatically upgraded to `store_owner`.
- **Role-based routing** — frontend redirects users to their role-specific home on login; `ProtectedRoute` enforces access control client-side (server also enforces via Guards).
- **Axios interceptor** — auto-attaches JWT to all requests; redirects to `/login` on 401.
