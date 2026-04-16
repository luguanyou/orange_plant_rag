from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.api.v1 import ping, chat, knowledge, admin
from app.db.database import Base, engine
from app.models.chat import ChatSession, ChatMessage
from app.services.vector_db import init_knowledge_base

# 在程序启动时，自动创建数据库和表
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时执行
    print("应用启动，开始初始化知识库...")
    init_knowledge_base()
    yield
    # 关闭时执行（如果需要清理资源可写在这里）
    print("应用关闭。")

app = FastAPI(
    title="脐橙农技 AI 辅助开方系统",
    description="基于 FastAPI + RAG 的脐橙种植辅助开方 API",
    version="0.1.0",
    lifespan=lifespan
)

# 注册路由
app.include_router(ping.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(knowledge.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

if __name__ == "__main__":
    import uvicorn
    # 注意这里运行的是 app.main:app
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
