from fastapi import APIRouter

router = APIRouter(tags=["Health Check"])

@router.get("/ping")
async def ping():
    """健康检查接口"""
    return {"status": "ok", "message": "pong"}
