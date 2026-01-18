# Daily Habit Tracker

A full-stack Daily Habit Tracker with **React (Vite)** frontend and **FastAPI** backend, featuring secure JWT authentication, Supabase PostgreSQL, and a beautiful dark mode UI.

## ✨ Features

- ✅ Create and track daily habits
- 🎯 Toggle habit completion with visual feedback
- 📊 Real-time progress dashboard with statistics
- 🗑️ Delete individual habits
- 🌅 "Start a New Day" - Reset all progress with one click
- 🌙 Dark/Light mode toggle
- 🔐 Secure authentication with Supabase
- 📱 Responsive design (mobile-friendly)

## 🌟 Bonus Features (Beyond Base Requirements)

This implementation includes several enhancements beyond the core requirements:

- **🎨 Modern UI/UX**: Beautiful dark mode with smooth transitions and visual feedback
- **🛡️ Double Security Layer**: Both API-level JWT validation AND database Row Level Security (RLS)
- **🗑️ Habit Management**: Delete individual habits or reset all progress with confirmation dialogs
- **📱 Fully Responsive**: Mobile-first design that works seamlessly on all devices
- **⚡ Real-time Updates**: Instant UI updates with optimistic rendering
- **🔄 State Management**: Clean Context API implementation for global state
- **🔌 Axios Interceptors**: Automatic JWT token injection in all API requests
- **📝 Comprehensive Logging**: Debug logs for easy troubleshooting
- **✨ Visual Polish**: Hover effects, animations, and professional styling

## 🛠️ Tech Stack

### Frontend
- **React** with **Vite** - Fast, modern development
- **Tailwind CSS** - Utility-first styling
- **Context API** - State management
- **Axios** - HTTP client with interceptors

### Backend
- **FastAPI** - High-performance Python API
- **PyJWT** - Offline JWT validation
- **Supabase Python SDK** - Database client
- **Uvicorn** - ASGI server

### Database
- **Supabase PostgreSQL** - Managed PostgreSQL with Row Level Security (RLS)

## 🚀 Quick Start for Evaluators

### Prerequisites
- **Node.js** (v16+) and **npm**
- **Python** (3.9+)
- **Supabase Account** (free tier works)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd habitapp
```

### 2. Database Setup
1. Create a new project on [Supabase](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy and paste the contents of `schema.sql`
4. Click **Run** to create tables and policies

### 3. Configure Environment Variables

> 🔒 **SECURITY NOTE**: This repository does **NOT** contain any secrets or credentials. All sensitive values must be configured locally.

#### Setting Up Your Environment

You need to create your own Supabase project and configure the environment variables:

**Step 1: Create a Supabase Project**
1. Sign up for a free account at [Supabase](https://supabase.com)
2. Create a new project
3. Go to **SQL Editor** in your Supabase dashboard
4. Copy and paste the contents of `schema.sql` from this repository
5. Click **Run** to create the required tables and security policies

**Step 2: Get Your Credentials**
1. In your Supabase dashboard, go to **Project Settings** → **API**
2. Note down the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **JWT Secret** (found under JWT Settings)

**Step 3: Configure Backend Environment**
1. Navigate to the `backend/` directory
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open `backend/.env` and fill in your Supabase credentials:
   ```ini
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your_anon_key_here
   SUPABASE_JWT_SECRET=your_jwt_secret_here
   ```

**Step 4: Configure Frontend Environment**
1. Navigate to the `frontend/` directory
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open `frontend/.env` and fill in your Supabase credentials:
   ```ini
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_KEY=your_anon_key_here
   ```

> ⚠️ **IMPORTANT**: Never commit your `.env` files to version control. They are already listed in `.gitignore`.

### 4. Install Dependencies

**Backend:**
```bash
cd backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
python -m uvicorn main:app --reload
```
Backend runs at: `http://localhost:8000`  
API Docs: `http://localhost:8000/docs`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs at: `http://localhost:5173`

### 6. Create an Account & Test
1. Open `http://localhost:5173`
2. Click **Sign Up** and create an account
3. Add some habits (e.g., "Drink water", "Exercise")
4. Toggle habits to mark them complete
5. Try the **🌅 Start a New Day** button to reset progress
6. Hover over habits to see the delete button

## 📁 Project Structure

```
habitapp/
├── backend/
│   ├── routers/
│   │   └── habits.py          # Habit CRUD endpoints
│   ├── auth.py                # JWT authentication
│   ├── db.py                  # Supabase client
│   ├── schemas.py             # Pydantic models
│   ├── main.py                # FastAPI app
│   ├── requirements.txt       # Python dependencies
│   └── .env.example           # Environment template
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx  # Main app page
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── api/
│   │   │   └── axios.js       # API client
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
├── schema.sql                 # Database schema
├── .gitignore
└── README.md
```

## 🔐 Authentication Flow

1. **Signup/Login**: Frontend uses Supabase Auth
2. **Token Storage**: JWT stored in Supabase session
3. **API Requests**: Token sent in `Authorization: Bearer <token>` header
4. **Backend Validation**: 
   - Extracts and verifies JWT offline using `PyJWT`
   - Validates signature, expiration, and audience
   - Extracts `user_id` from token claims
   - All queries filtered by `user_id` for security

## 🗄️ Database Schema

### Tables

**habits**
- `id` (UUID, PK)
- `user_id` (UUID, FK to auth.users)
- `name` (TEXT)
- `created_at` (TIMESTAMP)

**habit_logs**
- `id` (UUID, PK)
- `user_id` (UUID, FK to auth.users)
- `habit_id` (UUID, FK to habits)
- `log_date` (DATE)
- `is_done` (BOOLEAN)
- `created_at`, `updated_at` (TIMESTAMP)

**Constraints:**
- Unique: `(user_id, habit_id, log_date)` - One log per habit per day
- Cascade: Deleting a habit deletes all its logs

## 🎨 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/habits` | Create new habit |
| GET | `/api/habits` | List user's habits |
| POST | `/api/habits/{id}/toggle` | Toggle habit completion |
| DELETE | `/api/habits/{id}` | Delete habit |
| DELETE | `/api/habits/reset-all` | Reset all progress |
| GET | `/api/today-summary` | Get completion stats |

## 🐛 Troubleshooting

### Backend Issues

**"Table 'habits' not found"**
- Run `schema.sql` in Supabase SQL Editor

**"Permission Denied (RLS)"**
- Verify JWT secret is correct in backend `.env`
- Check RLS policies are created in Supabase

**Port 8000 already in use**
```bash
# Use different port
uvicorn main:app --reload --port 8001
```

### Frontend Issues

**"Network Error" or CORS issues**
- Ensure backend is running on port 8000
- Check `frontend/src/api/axios.js` has correct baseURL

**Environment variables not loading**
- Restart dev server after creating `.env`
- Ensure variables start with `VITE_`

## 🔒 Security Features

- **JWT Validation**: Offline token verification (no external calls)
- **Row Level Security**: Database-level user isolation
- **User Scoping**: All queries filtered by authenticated user ID
- **Token Expiration**: Automatic session timeout
- **CORS Protection**: Restricted to localhost origins

## 📝 Notes for Evaluators

- The app uses **offline JWT validation** for performance
- **RLS policies** ensure users can only access their own data
- The "Start a New Day" feature resets completion status but keeps habits
- Delete operations have confirmation dialogs to prevent accidents
- Dark mode preference is saved in localStorage

## 📄 License

This project is for educational/evaluation purposes.
