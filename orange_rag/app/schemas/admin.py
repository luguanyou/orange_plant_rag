from pydantic import BaseModel, ConfigDict
from typing import List
from datetime import datetime

class AdminMessageItem(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class AdminSessionLogResponse(BaseModel):
    session_id: int
    created_at: datetime
    messages: List[AdminMessageItem]
    
    model_config = ConfigDict(from_attributes=True)

class AdminSessionLogPagedResponse(BaseModel):
    total: int
    items: List[AdminSessionLogResponse]
