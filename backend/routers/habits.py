from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from datetime import date
from fastapi.security import HTTPAuthorizationCredentials
from supabase import create_client, Client, ClientOptions
from db import supabase as global_supabase, url, key
from auth import get_current_user, security
from schemas import HabitCreate, HabitResponse, SummaryResponse
from postgrest.exceptions import APIError

router = APIRouter(prefix="/api", tags=["habits"])

# Dependency to get an authenticated Supabase client for the current request
def get_user_db(creds: HTTPAuthorizationCredentials = Depends(security)) -> Client:
    token = creds.credentials
    # Create a new client instance with the user's token header
    # This ensures RLS policies (auth.uid() = user_id) work correctly
    return create_client(url, key, options=ClientOptions(headers={"Authorization": f"Bearer {token}"}))

@router.post("/habits", response_model=HabitResponse)
def create_habit(
    habit: HabitCreate, 
    user_id: str = Depends(get_current_user), 
    db: Client = Depends(get_user_db)
):
    print(f"DEBUG: Attempting to create habit for User {user_id}: {habit.name}")
    try:
        response = db.table("habits").insert({
            "user_id": user_id,
            "name": habit.name
        }).execute()
        
        print(f"DEBUG: Create Response: {response}")
    except APIError as e:
        print(f"DEBUG: PostgREST API Error: {e}")
        if e.code == "PGRST205":
             print("CRITICAL: 'habits' table not found! User needs to run schema.sql in Supabase.")
             raise HTTPException(status_code=500, detail="Database Setup Incomplete: Table 'habits' not found. Please run schema.sql in Supabase.")
        if e.code == "42501":
             print("CRITICAL: RLS Policy Violation. Ensure Token is forwarded.")
             raise HTTPException(status_code=500, detail=f"Permission Denied (RLS): {e.message}")
        raise HTTPException(status_code=500, detail=f"Database Error: {e.message}")
    except Exception as e:
        print(f"DEBUG: Supabase Insert Error: {e}")
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")
    
    if not response.data:
        print("DEBUG: Response data is empty!")
        raise HTTPException(status_code=500, detail="Failed to create habit - No data returned")
        
    return response.data[0]

@router.get("/habits", response_model=List[HabitResponse])
def list_habits(
    user_id: str = Depends(get_current_user),
    db: Client = Depends(get_user_db)
):
    today = date.today().isoformat()
    
    # Fetch habits (Scoped to user by RLS + Helper)
    habits_response = db.table("habits").select("*").eq("user_id", user_id).execute()
    habits = habits_response.data
    
    # Fetch today's logs to map 'is_done_today'
    logs_response = db.table("habit_logs")\
        .select("habit_id, is_done")\
        .eq("user_id", user_id)\
        .eq("log_date", today)\
        .execute()
        
    done_map = {log["habit_id"]: log["is_done"] for log in logs_response.data}
    
    results = []
    for h in habits:
        h["is_done_today"] = done_map.get(h["id"], False)
        results.append(h)
        
    return results

@router.post("/habits/{habit_id}/toggle")
def toggle_habit(
    habit_id: str, 
    user_id: str = Depends(get_current_user),
    db: Client = Depends(get_user_db)
):
    today = date.today().isoformat()
    
    # Check if log exists
    existing = db.table("habit_logs")\
        .select("*")\
        .eq("user_id", user_id)\
        .eq("habit_id", habit_id)\
        .eq("log_date", today)\
        .execute()
        
    if existing.data:
        # Toggle
        current_status = existing.data[0]["is_done"]
        new_status = not current_status
        db.table("habit_logs")\
            .update({"is_done": new_status, "updated_at": "now()"})\
            .eq("id", existing.data[0]["id"])\
            .execute()
        status_result = new_status
    else:
        # Create as Done
        db.table("habit_logs").insert({
            "user_id": user_id,
            "habit_id": habit_id,
            "log_date": today,
            "is_done": True
        }).execute()
        status_result = True
        
    return {"status": "success", "is_done": status_result}

@router.get("/today-summary", response_model=SummaryResponse)
def get_summary(
    user_id: str = Depends(get_current_user),
    db: Client = Depends(get_user_db)
):
    today = date.today().isoformat()
    
    # Total habits
    habits_res = db.table("habits").select("id", count="exact").eq("user_id", user_id).execute()
    total = habits_res.count
    
    if total == 0:
        return {"total": 0, "completed": 0, "percentage": 0.0}
    
    # Completed today
    logs_res = db.table("habit_logs")\
        .select("id", count="exact")\
        .eq("user_id", user_id)\
        .eq("log_date", today)\
        .eq("is_done", True)\
        .execute()
        
    completed = logs_res.count
    percentage = (completed / total) * 100
    
    return {"total": total, "completed": completed, "percentage": round(percentage, 1)}

@router.delete("/habits/reset-all")
def reset_all_progress(
    user_id: str = Depends(get_current_user),
    db: Client = Depends(get_user_db)
):
    """Delete ALL habits and their logs - complete fresh start"""
    try:
        # Delete all habits for the user (logs will cascade automatically)
        result = db.table("habits")\
            .delete()\
            .eq("user_id", user_id)\
            .execute()
        
        # Count deleted habits
        deleted_count = len(result.data) if result.data else 0
        
        return {
            "status": "success", 
            "message": "All habits deleted - fresh start!",
            "deleted_habits": deleted_count
        }
    except Exception as e:
        print(f"DEBUG: Reset all error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to reset: {str(e)}")

@router.delete("/habits/{habit_id}")
def delete_habit(
    habit_id: str,
    user_id: str = Depends(get_current_user),
    db: Client = Depends(get_user_db)
):
    """Delete a specific habit and all its associated logs (cascade)"""
    try:
        # First verify the habit exists and belongs to the user
        habit_check = db.table("habits")\
            .select("id")\
            .eq("id", habit_id)\
            .eq("user_id", user_id)\
            .execute()
        
        if not habit_check.data:
            raise HTTPException(status_code=404, detail="Habit not found or access denied")
        
        # Delete the habit (logs will cascade due to FK constraint)
        db.table("habits")\
            .delete()\
            .eq("id", habit_id)\
            .execute()
        
        return {"status": "success", "message": "Habit deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"DEBUG: Delete habit error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete habit: {str(e)}")

