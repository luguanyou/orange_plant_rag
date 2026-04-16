import os
import chromadb
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings

# 向量数据库保存路径
CHROMA_PERSIST_DIR = os.path.join(os.getcwd(), "chroma_data")
# 集合名称 (相当于关系型数据库里的表名)
COLLECTION_NAME = "orange_rag_qa"

_vector_store_instance = None

def get_vector_store():
    """
    初始化并返回 Chroma 向量数据库实例
    如果本地目录不存在，它会自动创建
    使用单例模式，避免每次调用都重新加载模型
    """
    global _vector_store_instance
    if _vector_store_instance is not None:
        return _vector_store_instance

    # 1. 配置 Embedding 模型
    embeddings = HuggingFaceEmbeddings(
        model_name="shibing624/text2vec-base-chinese"
    )

    # 2. 初始化 ChromaDB
    _vector_store_instance = Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=embeddings,
        persist_directory=CHROMA_PERSIST_DIR
    )
    
    return _vector_store_instance

def reset_knowledge_base():
    """
    一键清空知识库
    """
    global _vector_store_instance
    vector_store = get_vector_store()
    try:
        # 安全删除当前集合的数据
        vector_store.delete_collection()
    except Exception as e:
        print(f"删除集合时发生错误（可能集合已为空或不存在）: {e}")
    
    # 清空内存实例
    _vector_store_instance = None


def init_knowledge_base():
    """
    从 知识库.md 导入初始数据
    如果集合为空，则解析 Markdown 文件并存入向量库
    """
    vector_store = get_vector_store()
    
    # 检查是否已有数据
    existing_count = vector_store._collection.count()
    if existing_count > 0:
        print(f"知识库已有 {existing_count} 条数据，跳过初始化。")
        return
        
    print("知识库为空，准备从 知识库.md 导入数据...")
    md_path = os.path.join(os.getcwd(), "知识库.md")
    if not os.path.exists(md_path):
        print(f"未找到 {md_path}，跳过导入。")
        return
        
    # 解析 Markdown 文件
    with open(md_path, "r", encoding="utf-8") as f:
        content = f.read()
        
    import re
    from langchain_core.documents import Document
    
    # 使用正则匹配所有 Q&A
    # 格式为: ## 问：xxx\n答：xxx
    pattern = r"## 问：(.*?)\n答：(.*?)(?=\n## 问：|\Z)"
    matches = re.findall(pattern, content, re.DOTALL)
    
    documents = []
    for question, answer in matches:
        doc = Document(
            page_content=question.strip(),
            metadata={"answer": answer.strip(), "source": "知识库.md"}
        )
        documents.append(doc)
        
    if documents:
        vector_store.add_documents(documents)
        print(f"成功导入 {len(documents)} 条初始知识库数据。")
    else:
        print("未在 知识库.md 中找到符合格式的问答数据。")

