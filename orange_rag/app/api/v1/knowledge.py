from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas.knowledge import QARecord
from app.services.vector_db import get_vector_store, reset_knowledge_base, init_knowledge_base
from langchain_core.documents import Document

router = APIRouter(tags=["Knowledge Base API"])

@router.post("/kb/reset", summary="一键重置知识库")
async def reset_kb():
    """
    清空当前的 ChromaDB 数据，并从项目根目录下的 `知识库.md` 重新加载数据。
    """
    try:
        reset_knowledge_base()
        init_knowledge_base()
        return {"status": "success", "message": "知识库已重置并重新加载完毕。"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/kb/qa", summary="录入高权重知识到 ChromaDB")
async def add_knowledge(records: List[QARecord]):
    """
    接收一组问答对，将【问题】转换为向量后存入 ChromaDB，
    同时将【答案】作为附加信息（metadata）一起保存。
    这样以后用户问类似的问题时，我们就能通过向量相似度把对应的答案搜出来。
    """
    try:
        # 获取向量数据库实例
        vector_store = get_vector_store()
        
        # 将接收到的 JSON 数组转化为 Langchain 需要的 Document 对象
        documents = []
        for record in records:
            # page_content 是即将被【向量化】并在未来被【检索】的文本
            # metadata 是附加信息，检索到这段文本后，我们可以原封不动地把 metadata 取出来
            doc = Document(
                page_content=record.question,
                metadata={"answer": record.answer, "source": record.source}
            )
            documents.append(doc)
        
        # 存入 ChromaDB，此方法会自动调用 Embedding 模型将 page_content 转为向量并落盘保存
        vector_store.add_documents(documents)
        
        return {"status": "success", "message": f"成功录入 {len(records)} 条知识。"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
