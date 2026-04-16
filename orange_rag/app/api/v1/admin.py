from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from app.db.database import get_db
from app.models.chat import ChatSession
from app.schemas.admin import AdminSessionLogResponse, AdminSessionLogPagedResponse

router = APIRouter(tags=["Admin API"])

@router.get("/admin/chat/logs", response_model=AdminSessionLogPagedResponse)
def get_chat_logs(
    skip: int = Query(0, description="跳过多少条记录"),
    limit: int = Query(20, description="返回多少条记录"),
    db: Session = Depends(get_db)
):
    """
    管理端接口：查看所有用户的历史对话日志。
    支持分页（skip 和 limit），默认按时间倒序排列（最新的对话在最前）。
    """
    # 1. 先查询总条数
    total = db.query(ChatSession).count()

    # 2. 查询所有的会话，并按照创建时间倒序排列
    sessions = db.query(ChatSession)\
        .order_by(desc(ChatSession.created_at))\
        .offset(skip)\
        .limit(limit)\
        .all()
    
    # 3. 组装返回的数据结构
    result = []
    for session in sessions:
        # SQLAlchemy 的 relationship 会自动帮我们获取 session.messages
        # 我们按照时间正序排列消息（一问一答的顺序）
        sorted_messages = sorted(session.messages, key=lambda msg: msg.created_at)
        
        result.append(AdminSessionLogResponse(
            session_id=session.id,
            created_at=session.created_at,
            messages=sorted_messages
        ))
        
    return AdminSessionLogPagedResponse(total=total, items=result)
