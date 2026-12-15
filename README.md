# Novacrest Developers: full stack

- `client/`  React + Vite + Tailwind frontend (see client/README.md)
- `server/`  Express + MongoDB API (see server/README.md)

Quick start
1. cd server && npm install && cp .env.example .env   (fill in values)
2. npm run seed -- --content   (creates the first SUPER_ADMIN and default services)
3. npm run dev                 (API on http://localhost:5000)
4. cd ../client && npm install && cp .env.example .env
5. npm run dev                 (site on http://localhost:5173, admin at /admin)
