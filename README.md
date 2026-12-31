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

No SMS OTP provider is configured. The frontend accepts any six-digit OTP, then calls the demo-session endpoint. That endpoint creates/loads a MySQL user and issues an HTTP-only session cookie. The Render Blueprint enables this demo flow to support a demo deployment; use only fabricated data because any visitor can sign in as any phone number. Disable it and implement real OTP verification before using real user data.

After login, every account can choose to hire or list equipment. Listing CRUD, draft persistence, review submission, and photo upload use the API and MySQL. Photos are stored as Base64 in MySQL; this keeps uploads available across Render deploys without a persistent disk or object-storage service, but increases database storage and backup requirements. New submissions are `pending_review`; only an account with the `listings.review` permission can approve them and change the status to `verified`.

The migration creates the broader marketplace schema for profiles, villages, equipment, availability, bookings, price snapshots, payments, refunds, payouts, notifications, verification records, disputes, reviews, permissions, and audit history. Booking requests are available for approved equipment: renters choose a time and rental options, and owners approve or decline requests. Approved periods are checked against existing confirmed bookings and equipment availability blocks. Online payment, booking modifications, and post-approval cancellation are not implemented yet.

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

## Deploy to Render

The repository includes a Render Blueprint in `render.yaml` for one web service serving both the Angular app and Express API. Connect the repository in Render, provide the external MySQL connection values when prompted, and deploy. The build compiles both apps; each service start applies pending SQL migrations before listening on Render's `PORT`. The health check uses `/api/v1/health/ready`.

Use a MySQL 8.0.16+ database with a user allowed to create/alter tables for migrations. TLS is enabled by default in the Blueprint; set `DATABASE_SSL=false` if the database provider does not support TLS, or provide its CA certificate through `DATABASE_SSL_CA` when required. Never add database credentials or certificates to the repository. Optionally set `ADMIN_EMAIL` and `ADMIN_PASSWORD` as Render environment variables to provision the configured admin account.

Before deploying an existing installation with disk-based photos, apply the migrations while the existing photo files are still accessible, then run `npm --prefix api run db:backfill-photos` with the same database configuration and `UPLOAD_DIRECTORY` pointing at those files. The command copies each legacy image into MySQL and removes its file only after the database update succeeds. Verify the backfill before moving the database to Render; legacy files are not included in a database export.
