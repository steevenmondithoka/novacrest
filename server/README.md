# Novacrest Developers: API server

Node.js, Express, MongoDB (Mongoose). Serves the React frontend and the admin dashboard.

## Setup
    cd server
    npm install
    cp .env.example .env        # fill MONGODB_URI, JWT_SECRET, CLIENT_URL (and email/Cloudinary when ready)
    npm run seed -- --content   # creates the first SUPER_ADMIN (ADMIN_EMAIL + SEED_ADMIN_PASSWORD) and the default services
    npm run dev                 # http://localhost:5000/api/health
After seeding, delete `SEED_ADMIN_PASSWORD` from `.env`. There is no registration endpoint; additional admins must be created by script.

## Behaviour notes
- **Auth:** JWT in an httpOnly cookie (also accepts `Authorization: Bearer`). Roles: SUPER_ADMIN, ADMIN. Only SUPER_ADMIN can delete enquiries and applications.
- **Responses:** `{success, message, data}`; lists return `data: {items, meta}`.
- **Public vs admin lists:** `GET /api/{opportunities,services,projects,updates}` return only active/published items. A logged-in admin can add `?all=true` to see everything.
- **Files:** max 5 MB, extension and MIME whitelisted, random stored names. Resumes and enquiry documents are private: `GET /api/applications/:id/resume` and `GET /api/enquiries/:id/document` (admin only). With Cloudinary configured they upload as `authenticated` and are served by a 5-minute signed URL; without it they are saved under `uploads/private` for local development. Public images are served from `uploads/public` or Cloudinary.
- **Email:** Gmail via Nodemailer (use an app password). Sending is fire-and-forget; failures are logged and never fail a submission. If `EMAIL_USER`/`EMAIL_PASS` are empty, emails are skipped.
- **Spam:** per-IP form rate limit (8/hour), login limit (10/15 min), hidden honeypot field `hp`, duplicate detection (same email + message within 24 h; same email + opportunity).
- **Exports:** `GET /api/enquiries/export` and `/api/applications/export` accept the same filters as the list plus `format=csv|xlsx`.

## Endpoints
Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/password`
Enquiries: `POST /api/enquiries` (public), then admin: `GET /`, `GET /export`, `GET /:id`, `GET /:id/document`, `PATCH /:id/status|remarks|priority`, `DELETE /:id`
Opportunities: public `GET /`, `GET /:slug`; admin `POST /`, `PUT /:id`, `DELETE /:id`
Applications: `POST /api/applications` (public, multipart `resume`), admin `GET /`, `GET /export`, `GET /:id`, `GET /:id/resume`, `PATCH /:id/status`, `DELETE /:id`
Services / Projects / Updates: public `GET /`, `GET /:slug`; admin `POST /`, `PUT /:id`, `DELETE /:id` (multipart for images)
Settings: public `GET /api/settings/site`, `GET /api/settings/edtech`; admin `PATCH /api/admin/settings/site|edtech`
Dashboard: `GET /api/admin/dashboard`
A Postman collection is in `postman/Novacrest.postman_collection.json`.

## Production checklist
- `NODE_ENV=production`, HTTPS, a 48+ byte random `JWT_SECRET`, MongoDB Atlas URI, exact `CLIENT_URL` origin(s).
- Different domains for site and API: set `COOKIE_SAMESITE=none` (requires HTTPS).
- Set Cloudinary variables so files are not stored on the server disk.
- Point the host's health check at `/api/health`.
