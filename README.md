# SkillBridge — SIH 26044 Starter

A hackathon-ready full-stack prototype for:
**Portal for Academia–Industry collaboration for Skill Mapping, Internships and Placement**

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Authentication: JWT (demo credentials)
- Data: JSON file for rapid prototyping
- Charts: Recharts
- Icons: Lucide React

## Demo accounts
- Student: `student@demo.com` / `student123`
- Industry: `industry@demo.com` / `industry123`
- Faculty: `faculty@demo.com` / `faculty123`
- Admin: `admin@demo.com` / `admin123`

## Run
Open two VS Code terminals.

### Terminal 1 — backend
```bash
cd backend
npm install
npm run dev
```

Backend: http://localhost:5000

### Terminal 2 — frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Important
The JSON datastore is intentionally used for the first SIH prototype so the team can get a working demo quickly. For a production deployment, move the data layer to PostgreSQL/Supabase and add proper password hashing, email verification, file storage, audit logs and rate limiting.
