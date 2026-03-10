# Lifegraph Backend 🚀
Node.js + Express + Supabase

---

## Ishga tushirish

### 1. Paketlarni o'rnating
```bash
npm install
```

### 2. `.env` faylini sozlang
```env
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_role_key
```
> Supabase → Settings → API dan oling

### 3. Jadvallarni yarating
`supabase_setup.sql` kodni:
**Supabase → SQL Editor → New Query** ga joylashtiring → **Run**

### 4. Serverni ishga tushiring
```bash
npm run dev
```

---

## API Endpointlar

### 🔐 Auth (`/api/auth`)
| Method | URL | Tavsif |
|--------|-----|--------|
| POST | /register | Ro'yxatdan o'tish |
| POST | /login | Tizimga kirish |
| POST | /logout | Chiqish |
| GET  | /me | Joriy user |

### ✅ Tasks (`/api/tasks`) — Token kerak
| Method | URL | Tavsif |
|--------|-----|--------|
| GET    | /?date=yyyy-MM-dd | Tasklarni olish |
| POST   | / | Yangi task |
| PUT    | /:id | Taskni yangilash |
| DELETE | /:id | Taskni o'chirish |
| POST   | /sync | Offline sync |
| POST   | /:id/log | Fokus log |

### ⏱ Focus (`/api/focus`) — Token kerak
| Method | URL | Tavsif |
|--------|-----|--------|
| POST   | / | Fokus sessiyasini saqlash |
| GET    | /?date=yyyy-MM-dd | Sessiyalarni olish |
| GET    | /analytics | Heatmap ma'lumotlari |

---

## Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```
