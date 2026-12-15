# Novacrest Developers: Frontend

React + Vite + Tailwind 3 + React Router + Axios + Lucide. Frontend only.

## Setup
    npm install
    npm run dev      # http://localhost:5173
    npm run build

## Configure
- `src/config/site.js`: contact details, social links and Classplus app links (Play Store, App Store, Open App). Empty links render as disabled "coming soon" buttons.
- `.env`: copy `.env.example`. Set `VITE_ENABLE_ADMIN_PROTOTYPE=true` to view the admin screens at `/admin`.

## Connecting to the backend
1. Start the API from `server/` (see its README) and make sure `CLIENT_URL` there matches this site's origin.
2. Copy `.env.example` to `.env` and set `VITE_API_URL`.
3. Log in at `/admin` with the administrator created by `npm run seed` in the server.

What is live from the API: enquiry, contact and application forms, Career Hub listings, services, projects, updates, site settings (contact details, social links, hero/about/CTA text, app links) and the whole admin dashboard. Where the database is still empty, services, projects and updates fall back to built-in demonstration content (labelled "Demo content"). `src/services/mockService.js` is only a default for forms that are not given a real submit function.

## Notes
- Images are built-in SVG illustrations unless a project, service or update has an uploaded image, or `src/config/images.js` is filled in.
- 3D effects use CSS 3D transforms (no extra libraries). Legal pages are placeholders needing real text.
