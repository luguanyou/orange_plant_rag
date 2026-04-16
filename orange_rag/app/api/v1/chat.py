from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
from app.db.database import get_db
from app.models.chat import ChatSession, ChatMessage
from app.schemas.chat import ChatSessionResponse, ChatMessageRequest, ChatMessageResponse
from app.services.llm import analyze_intent, generate_prescription_stream
from app.services.vector_db import get_vector_store

router = APIRouter(tags=["Chat API"])

@router.post("/chat/sessions", response_model=ChatSessionResponse)
def create_session(db: Session = Depends(get_db)):
    """
    新建一个对话会话 (Session)
    每次用户打开网页，或点击“新对话”时，调用此接口获取一个新的 session_id
    """
    new_session = ChatSession()
    db.add(new_session)
    db.commit()          # 将变更提交到数据库
    db.refresh(new_session) # 刷新数据，拿到自增的 id 等信息
    
    return new_session

@router.post("/chat/message")
def send_message(request: ChatMessageRequest, db: Session = Depends(get_db)):
    """
    核心 API: 处理用户的一条对话消息，进行意图识别和槽位填充
    如果信息不全，则追问；如果全了，进行 RAG 检索并流式返回结果。
    返回格式为 Server-Sent Events (SSE)。
    """
    # 1. 验证对应的 session 是否存在
    session = db.query(ChatSession).filter(ChatSession.id == request.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="对应的会话记录不存在")

    # 2. 将用户的话存入数据库
    user_msg = ChatMessage(session_id=session.id, role="user", content=request.message)
    db.add(user_msg)
    db.commit()

    # 3. 构造历史记录传给大模型 (取该会话下的最近几条记录，比如最后 6 条)
    recent_messages = db.query(ChatMessage)\
        .filter(ChatMessage.session_id == session.id)\
        .order_by(ChatMessage.created_at.asc())\
        .limit(6)\
        .all()
    
    history_for_llm = [
        {"role": msg.role, "content": msg.content} for msg in recent_messages
        if msg.id != user_msg.id 
    ]

    # 4. 调用大模型，提取槽位信息（症状和树龄）
    intent_result = analyze_intent(request.message, history_messages=history_for_llm)

    def stream_generator():
        # 5. 根据大模型的判断，给出最终答复
        if not intent_result.is_complete:
            # 信息不全，直接返回追问的话术（一次性返回，但为了兼容流式也封装成块）
            final_reply = intent_result.reply
            yield f"data: {json.dumps({'chunk': final_reply, 'is_complete': False}, ensure_ascii=False)}\n\n"
            
            # 6. 存入数据库
            assistant_msg = ChatMessage(session_id=session.id, role="assistant", content=final_reply)
            db.add(assistant_msg)
            db.commit()
        else:
            # 信息集齐了！开始 RAG 检索开方流程
            query = f"脐橙症状：{intent_result.symptom}，树龄：{intent_result.tree_age}"
            vector_store = get_vector_store()
            docs = vector_store.similarity_search(query, k=3)
            
            retrieved_knowledge = []
            for i, doc in enumerate(docs):
                q = doc.page_content
                a = doc.metadata.get("answer", "无解答内容")
                retrieved_knowledge.append(f"知识{i+1}:\n问: {q}\n答: {a}")
                
            # 调用大模型流式接口
            stream = generate_prescription_stream(
                symptom=intent_result.symptom,
                tree_age=intent_result.tree_age,
                knowledge_list=retrieved_knowledge
            )
            
            full_reply = ""
            for chunk in stream:
                full_reply += chunk
                # 使用 SSE 格式返回每个片段
                yield f"data: {json.dumps({'chunk': chunk, 'is_complete': True}, ensure_ascii=False)}\n\n"
                
            # 6. 将大模型（系统）的完整答复存入数据库
            assistant_msg = ChatMessage(session_id=session.id, role="assistant", content=full_reply)
            db.add(assistant_msg)
            db.commit()

    return StreamingResponse(stream_generator(), media_type="text/event-stream")
