from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import habits

app = FastAPI(title="Daily Habit Tracker API")

# CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(habits.router)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Habit Tracker API is running"}
