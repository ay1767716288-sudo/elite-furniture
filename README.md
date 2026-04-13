# 🪑 Elite Furniture — E-Commerce V3

Full-stack furniture marketplace with PHP Laravel backend and Next.js frontend.

---

## 🗂️ Project Structure

```
E-Commerce V3/
├── backend/     → PHP 8.2 + Laravel 11 (REST API)
└── frontend/    → Next.js 14 + Tailwind CSS
```

---

## ⚡ Quick Start

### 1. Install PHP & Composer (Windows)

1. Download PHP 8.2: https://windows.php.net/download (VS16 x64 Non Thread Safe ZIP)
2. Extract to `C:\php`
3. Add `C:\php` to Windows PATH
4. Rename `php.ini-development` → `php.ini`
5. Enable in php.ini (remove the `;`):
   ```
   extension=pdo_mysql
   extension=mbstring
   extension=openssl
   extension=fileinfo
   extension=curl
   ```
6. Download Composer: https://getcomposer.org/Composer-Setup.exe
7. Run installer, point to `C:\php\php.exe`

### 2. Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Copy env file
copy .env.example .env

# Generate app key
php artisan key:generate

# Generate JWT secret
php artisan jwt:secret

# Edit .env with your database credentials (see below)

# Run migrations + seed
php artisan migrate --seed

# Start server
php artisan serve --port=8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies (requires Node.js 18+)
npm install

# Create env file
copy .env.example .env.local

# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Start dev server
npm run dev
```

Open http://localhost:3000

---

## 🔑 Default Admin Account

```
Email:    admin@elitefurniture.com
Password: Admin@1234
```

**Change this password immediately after first login!**

---

## 🌐 Free Services Setup

### Database — Aiven (Free MySQL)
1. Sign up: https://aiven.io
2. Create MySQL service (free tier)
3. Copy connection details to `.env`

### Email — Resend (Free 3,000/month)
1. Sign up: https://resend.com
2. Create API key
3. Add to `.env` as `MAIL_PASSWORD`

### Images — Cloudinary (Free 25GB)
1. Sign up: https://cloudinary.com
2. Copy Cloud Name, API Key, API Secret to `.env`

### Deploy Backend — Railway (Free)
1. Sign up: https://railway.app
2. New project → Deploy from GitHub
3. Add environment variables
4. Done — get your URL

### Deploy Frontend — Vercel (Free)
1. Sign up: https://vercel.com
2. Import GitHub repo
3. Set `NEXT_PUBLIC_API_URL` to your Railway backend URL
4. Deploy

---

## 📡 API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/forgot-password` | Request reset code |
| POST | `/api/auth/reset-password` | Reset password |
| POST | `/api/auth/refresh` | Refresh access token |

### Shop (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filter/search/paginate) |
| GET | `/api/products/{slug}` | Product detail |
| GET | `/api/products/categories` | List categories |

### User (Auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart |
| POST | `/api/cart` | Add item |
| PUT | `/api/cart/{id}` | Update quantity |
| DELETE | `/api/cart/{id}` | Remove item |
| POST | `/api/orders` | Place order |
| GET | `/api/orders` | Order history |
| POST | `/api/wishlist/toggle` | Toggle wishlist |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard overview |
| GET | `/api/admin/stats/revenue` | Revenue chart data |
| GET | `/api/admin/stats/top-products` | Top sellers |
| POST | `/api/admin/products` | Create product |
| PUT | `/api/admin/products/{id}` | Update product |
| DELETE | `/api/admin/products/{id}` | Delete product |
| PATCH | `/api/admin/orders/{id}/status` | Update order status |

---

## 🔐 Security Features

- JWT Access tokens (15 min) + Refresh tokens (7 days) with rotation
- OTP email verification (10 min expiry, 5 attempt limit)
- Account lockout after 5 failed logins (15 min cooldown)
- bcrypt password hashing (12 rounds)
- CORS restricted to frontend domain only
- Security headers (CSP, HSTS, X-Frame-Options, etc.)
- Rate limiting per IP on all auth endpoints
- Input validation on all endpoints
- SQL injection protection via Eloquent ORM
- Cloudinary image upload (no direct file storage)
- Tokens stored as SHA-256 hashes in database

---

## 🧪 Test Auth Flow

```bash
# 1. Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"Test@1234","password_confirmation":"Test@1234"}'

# 2. Verify OTP (check your email)
curl -X POST http://localhost:8000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","code":"123456"}'

# 3. Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test@1234"}'
```
