from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class ChatSessionResponse(BaseModel):
    """创建会话后返回给前端的数据格式"""
    id: int
    created_at: datetime

    # 允许 Pydantic 读取 SQLAlchemy 对象
    model_config = ConfigDict(from_attributes=True)

class ChatMessageRequest(BaseModel):
    """用户发送聊天消息时传入的格式"""
    session_id: int
    message: str

class ChatMessageResponse(BaseModel):
    """返回给用户的消息格式"""
    reply: str
    is_complete: bool  # 告诉前端：槽位是不是收集齐了

