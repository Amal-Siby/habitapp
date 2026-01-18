from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class HabitCreate(BaseModel):
    name: str

class HabitResponse(BaseModel):
    id: UUID
    user_id: UUID
    name: str
    created_at: datetime
    # We might want to include today's status in the list, 
    # but the prompt separates "List habits" and "Toggle". 
    # For UI, knowing if it's done today is useful in the list.
    # I'll add an optional field for convenience if logic permits, 
    # but per strict requirements, I should stick to the base model first.
    # However, to render "Checkbox: Done today", the frontend needs to know.
    # So I will add `is_done_today` to the response or handle it in the list logic.
    is_done_today: bool = False 

class SummaryResponse(BaseModel):
    total: int
    completed: int
    percentage: float
