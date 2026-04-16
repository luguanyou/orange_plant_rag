from pydantic import BaseModel, Field

class QARecord(BaseModel):
    """录入单条问答对的数据格式"""
    question: str = Field(..., description="用户可能问的问题，如：脐橙叶子发黄怎么办？")
    answer: str = Field(..., description="标准回答，如：可能是缺氮，建议喷施尿素。")
    source: str = Field(default="manual", description="知识来源标记")
