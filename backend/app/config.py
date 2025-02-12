from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    openai_api_key: str
    chroma_persist_dir: str = "./data/chroma"
    upload_dir: str = "./data/uploads"
    chunk_size: int = 1000
    chunk_overlap: int = 200
    embedding_model: str = "text-embedding-3-small"
    llm_model: str = "gpt-4o-mini"
    llm_temperature: float = 0.1
    retrieval_k: int = 5
    max_conversation_history: int = 10

    class Config:
        env_file = ".env"


settings = Settings()
