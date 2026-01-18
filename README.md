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

> ⚠️ **IMPORTANT FOR EVALUATORS**: If you encounter any issues setting up your own Supabase project, you can use the provided credentials below to test the application immediately.

#### Option 1: Use Provided Credentials (Recommended for Quick Testing)

The `.env` files are already included in this repository with working credentials. You can use them directly:

**Backend** - `backend/.env` (already exists):
```ini
SUPABASE_URL=https://zbzshqqyoyhikdujsrjg.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpiemhxcXlveWhpa2R1anNyamciLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczNjY3NjYxMCwiZXhwIjoyMDUyMjUyNjEwfQ.DvNqOSCKnbMwFfvgaqOm7A_WUwakU3s
SUPABASE_JWT_SECRET=4riKHHtGH9FKw9soUFGicsXTwvEEDatfcHOEu02WGzpfbuIN+byuiB0tsMo25SloXS6O+ZXM4HkvJIrVuhScuw==
```

**Frontend** - `frontend/.env` (already exists):
```ini
VITE_SUPABASE_URL=https://zbzshqqyoyhikdujsrjg.supabase.co
VITE_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpiemhxcXlveWhpa2R1anNyamciLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczNjY3NjYxMCwiZXhwIjoyMDUyMjUyNjEwfQ.DvNqOSCKnbMwFfvgaqOm7A_WUwakU3s
```

✅ **These credentials are ready to use** - No setup required! Just skip to step 4.

#### Option 2: Use Your Own Supabase Project

If you prefer to set up your own database:

1. Create a new Supabase project
2. Run `schema.sql` in the SQL Editor
3. Replace the values in `backend/.env` and `frontend/.env` with your credentials

> 💡 **Finding your credentials:**
> - Go to Supabase Dashboard → **Project Settings** → **API**
> - `SUPABASE_URL` = Project URL
> - `SUPABASE_KEY` = anon/public key
> - `SUPABASE_JWT_SECRET` = JWT Secret (under JWT Settings)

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
