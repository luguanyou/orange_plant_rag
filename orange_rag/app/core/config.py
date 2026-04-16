from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """
    项目全局配置类，Pydantic 会自动从 .env 文件或者系统环境变量中读取同名字段。
    """
    OPENAI_API_KEY: str = "sk-placeholder"
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_MODEL_NAME: str = "gpt-4o-mini" # 我们使用高性价比的模型
    
    # 指明去哪里读取 .env
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

# 实例化配置对象，全局单例
settings = Settings()
