from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker

# SQLite 数据库文件路径
SQLALCHEMY_DATABASE_URL = "sqlite:///./orange_rag.db"

# 创建数据库引擎
# check_same_thread=False 是 SQLite 特有的参数，允许在多线程中复用同一个连接（FastAPI 是异步/多线程的）
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 创建数据库会话类
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 创建基本映射类，所有的数据库模型都要继承它
Base = declarative_base()

# 依赖项函数，用于在每次请求时获取数据库会话
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
