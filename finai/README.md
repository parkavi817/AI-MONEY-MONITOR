# FinAI - AI Money Mentor

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Bun (for frontend)

### Backend Setup
```bash
cd finai-backend
npm install
# Copy .env.example to .env and add MONGO_URI, JWT_SECRET, GROQ_API_KEY (or OpenAI key)
npm start
```
Backend runs on http://localhost:5000

### Frontend Setup
```bash
cd finai
bun install
bun dev
```
Frontend runs on http://localhost:5173 (Vite defaults)

### Features Integrated
- ✅ Auth (signup/login)
- ✅ Money Health Score (6D assessment → DB → Dashboard)
- ✅ Dashboard summary (pulls latest scores/investments/goals)
- ✅ API schemas aligned between FE/BE
- ✅ Error handling & loading states

### Test Integration Flow
1. Frontend → Signup/Login
2. Go to Health Score → Complete quiz → See score & radar chart
3. Dashboard → See health score populated
4. Schemas match: Health scores stored/retrieved correctly

## Backend APIs
All `/api/*` protected by JWT.

## Environment
- Backend: `.env` → MONGO_URI, JWT_SECRET, etc.
- Frontend: `.env` → VITE_API_URL=http://localhost:5000/api (already set)

Enjoy your AI-powered financial advisor! 💰🤖
