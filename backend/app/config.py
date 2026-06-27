import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    PROJECT_NAME: str = "DecisionDNA AI Backend"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./decisiondna.db")
    
    # AI Keys (If missing, agents will fallback to detailed simulation logic)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    OLLAMA_API_URL: str = os.getenv("OLLAMA_API_URL", "http://localhost:11434")

    # App preferences
    PORT: int = int(os.getenv("PORT", 8000))
    DEBUG: bool = True

settings = Settings()
