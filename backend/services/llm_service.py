import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv()

def get_gemini_llm() -> LLM:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing in the .env file")
    
    return LLM(
        model="gemini/gemini-3.8-flash",
        api_key=api_key,
        temperature=0.3  # Low temperature keeps research factual and grounded
    )