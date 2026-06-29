# 📡 Content Broadcasting System !

A backend system for broadcasting educational content from teachers to students, with principal approval workflows.

## 🛠 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt
- **File Upload:** Multer (local storage)
- **Rate Limiting:** express-rate-limit

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js v18+
- PostgreSQL v14+

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd content-broadcasting-system
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=content_broadcasting
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your_super_secret_key
```

### 3. Create Database

```sql
CREATE DATABASE content_broadcasting;
```

### 4. Run Migrations

```bash
npm run db:migrate
```

### 5. Seed Default Users

```bash
npm run db:seed
```

Default credentials (password: `password123`):
- **Principal:** principal@school.com
- **Teacher 1:** teacher1@school.com
- **Teacher 2:** teacher2@school.com
- **Teacher 3:** teacher3@school.com

### 6. Start Server

```bash
# Development
npm run dev

# Production
npm start
```

---

## 📁 Project Structure

```
src/
├── app.js                    # Entry point
├── config/
│   ├── db.js                 # PostgreSQL pool
│   ├── migrate.js            # Table creation
│   └── seed.js               # Default data
├── controllers/              # Request handlers
├── routes/                   # Route definitions
├── services/                 # Business logic
├── middlewares/              # Auth, upload, validation, rate limit
├── models/                   # DB query methods
├── utils/                    # JWT, response helpers, scheduler
└── uploads/                  # Local file storage
```

---

## 📌 API Reference

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login, get JWT |
| GET | `/api/auth/me` | ✅ Any | Get current user |

### Content (Teacher)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/content/upload` | 🎓 Teacher | Upload content file |
| GET | `/api/content/my` | 🎓 Teacher | View own content |

**Upload body (multipart/form-data):**
```
title        (required)
file         (required) JPG/PNG/GIF, max 10MB
subject      (required) e.g. maths, science
description  (optional)
start_time   (optional) ISO 8601 datetime
end_time     (optional) ISO 8601 datetime
rotation_duration (optional) minutes, default 5
```

### Content (Principal)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/content/all` | 👑 Principal | All content (paginated) |
| GET | `/api/content/pending` | 👑 Principal | Pending content |
| PATCH | `/api/content/:id/review` | 👑 Principal | Approve or reject |

**Review body:**
```json
{
  "status": "approved",
  "rejection_reason": ""
}
```

### Public Broadcasting (Students)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/content/live/:teacherId` | — | Get live content for teacher |
| GET | `/api/content/live/1?subject=maths` | — | Filter by subject |

**teacherId** can be:
- A UUID: `/api/content/live/550e8400-e29b-41d4-a716-446655440000`
- An integer index: `/api/content/live/1` (1st teacher by signup date)

**Response (content available):**
```json
{
  "success": true,
  "data": {
    "available": true,
    "teacher": { "id": "...", "name": "Teacher One" },
    "live_content": [
      {
        "subject": "maths",
        "content": {
          "id": "...",
          "title": "Algebra Chapter 1",
          "file_url": "/uploads/maths/file.png",
          "file_type": "image/png",
          "rotation_order": 1,
          "duration_minutes": 5,
          "active_until": "2026-04-28T10:05:00Z"
        }
      }
    ]
  }
}
```

**Response (no content):**
```json
{
  "success": true,
  "message": "No content available",
  "data": { "available": false, "message": "No content available" }
}
```

---

## 🔄 Scheduling Logic

- Each `(teacher, subject)` pair has an independent rotation slot
- Content items are assigned `rotation_order` and `duration` (minutes)
- Active item is determined **on every request** using:
  ```
  positionInCycle = Date.now() % totalCycleDurationMs
  ```
- No cron jobs needed — purely time-based, stateless computation
- Content only appears if: `status = approved` AND `start_time ≤ now ≤ end_time`

---

## ⚠️ Edge Cases Handled

| Case | Behavior |
|------|----------|
| No approved content for teacher | Returns `{ available: false }` |
| Approved but outside time window | Not shown |
| No start_time / end_time set | Not shown (not active) |
| Invalid teacher ID | Returns `{ available: false }` |
| Invalid subject | Returns `{ available: false }` |
| Content pending/rejected | Never exposed publicly |

---

## 🔒 Security

- All private routes require `Authorization: Bearer <token>`
- Passwords hashed with bcrypt (10 rounds)
- Role checks enforced at route level
- Rate limiting on auth (10/15min) and broadcast (60/min) endpoints
- File type validated by both MIME type and extension
- No sensitive fields (password_hash) returned in any response

---

## 🎁 Bonus Features Implemented

- ✅ Rate limiting (express-rate-limit)
- ✅ Pagination on list endpoints (`?page=1&limit=20`)
- ✅ Subject filtering (`?subject=maths`)
- ✅ Teacher filtering (`?uploadedBy=<id>`)

---

## 📝 Assumptions

- `start_time` and `end_time` must both be set for content to be eligible for rotation
- Content with missing schedule times is treated as "not active"
- Teacher IDs in the public endpoint support integer indexing (1-based) for convenience
- Files are served from `/uploads/` as static assets
- Subject names are case-insensitive (stored lowercase)
