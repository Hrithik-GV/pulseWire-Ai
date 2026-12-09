import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv()

def get_gemini_llm() -> LLM:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing in the .env file")
    
    # Default to gemini-3.5-flash-lite or gemini-4-hydrogen to avoid 3.8-flash traffic spikes
    model_name = os.getenv("GEMINI_MODEL", "gemini/gemini-3.5-flash-lite")
    
    return LLM(
        model=model_name,
        api_key=api_key,
        temperature=0.3,
        max_retries=3,  # Retries transient 503 errors with backoff
    )