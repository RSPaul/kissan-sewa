# Kissan Sewa

Mobile-first agricultural equipment rental marketplace PWA.

The welcome, login, signup, phone-entry, OTP verification, profile setup, marketplace choices, equipment listing, and completion screens are separate standalone components. The Angular app calls the versioned Express API through the development proxy at `/api/v1`.

## Run locally

Install the frontend and API dependencies:

```powershell
npm install
npm --prefix api install
```

Configure MySQL and the API:

```powershell
Copy-Item api\.env.example api\.env
```

Edit `api\.env` with a local MySQL database, password, and a private JWT secret. The included MySQL 8.4 compose service is optional:

```powershell
Set-Location api
docker compose --env-file .env up -d mysql
Set-Location ..
npm run db:migrate
npm run api:dev
```

For an existing MySQL instance, create a database and application user matching `DATABASE_NAME`, `DATABASE_USER`, and `DATABASE_PASSWORD` in `api\.env` before running migrations:

```sql
CREATE DATABASE kissan_sewa CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'kissan_app'@'%' IDENTIFIED BY 'change-this-local-password';
GRANT ALL PRIVILEGES ON kissan_sewa.* TO 'kissan_app'@'%';
```

In another terminal, run the Angular PWA:

```powershell
npm start
```

The API listens on `http://127.0.0.1:3000`; Angular proxies `/api` requests to it. API endpoint documentation is in [api/docs/openapi.yaml](./api/docs/openapi.yaml).

## Authentication and listing behavior

No SMS OTP provider is configured. The frontend accepts any six-digit OTP, then calls the development-only demo-session endpoint. That endpoint creates/loads a MySQL user and issues an HTTP-only session cookie. It is disabled in production and must be replaced with real OTP verification before deployment.

After login, every account can choose to hire or list equipment. Listing CRUD, draft persistence, review submission, and photo upload use the API and MySQL. Photos are compressed by the browser and stored in the local `api/uploads` directory for development; use private object storage for deployment. New submissions are `pending_review`; only an account with the `listings.review` permission can approve them and change the status to `verified`.

The migration creates the broader marketplace schema for profiles, villages, equipment, availability, bookings, price snapshots, payments, refunds, payouts, notifications, verification records, disputes, reviews, permissions, and audit history. Only demo authentication and equipment listing endpoints are implemented so far; booking and payment endpoints are future work.

The development server is available at `http://localhost:4200/`.

## Validate

```powershell
npm run build
npm test -- --watch=false
npm run api:build
npm run api:test
```

The API requires MySQL 8.0.16 or later. Database credentials and JWT secrets are read from `api\.env`; never commit that file. For local review testing, grant permission to an account after its first sign-in:

```sql
INSERT INTO user_permissions (user_id, permission_code)
SELECT id, 'listings.review' FROM users WHERE phone_number = 'your-10-digit-phone';
```

This direct grant is for local development only and is not audit-logged. Production needs a separate audited admin bootstrap and OTP provider.
