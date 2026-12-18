import logging
import os
from typing import Callable, TypeVar
from crewai import LLM
from dotenv import load_dotenv
from google.genai.errors import APIError

load_dotenv()

logger = logging.getLogger(__name__)

T = TypeVar("T")

DEFAULT_PRIMARY_MODEL = "gemini/gemini-3.5-flash-lite"
DEFAULT_FALLBACK_MODELS = [
    "gemini/gemini-3.6-flash",
    "gemini/gemini-3.8-flash",
    "gemini/gemini-4-hydrogen",
]
TRANSIENT_HTTP_CODES = {408, 429, 500, 502, 503, 504, 529}


def _build_retry_http_options() -> dict:
    """Builds google-genai HttpOptions dict because CrewAI GeminiCompletion ignores max_retries."""
    return {
        "retry_options": {
            "attempts": 5,
            "initial_delay": 2.0,
            "max_delay": 30.0,
            "exp_base": 2.0,
            "jitter": 1.0,
            "http_status_codes": sorted(TRANSIENT_HTTP_CODES),
        }
    }


def get_gemini_model_candidates() -> list[str]:
    """Returns ordered, deduplicated Gemini model identifiers (primary first, then fallbacks)."""
    primary = os.getenv("GEMINI_MODEL", DEFAULT_PRIMARY_MODEL).strip() or DEFAULT_PRIMARY_MODEL
    raw_fallbacks = os.getenv("GEMINI_FALLBACK_MODELS", "")
    fallbacks = (
        [m.strip() for m in raw_fallbacks.split(",") if m.strip()]
        if raw_fallbacks.strip()
        else list(DEFAULT_FALLBACK_MODELS)
    )

    candidates: list[str] = []
    for model in [primary, *fallbacks]:
        if model not in candidates:
            candidates.append(model)
    return candidates


def get_gemini_llm(model_name: str | None = None) -> LLM:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing in the .env file")

    selected_model = (
        model_name.strip()
        if model_name and model_name.strip()
        else get_gemini_model_candidates()[0]
    )

    return LLM(
        model=selected_model,
        api_key=api_key,
        temperature=0.3,
        client_params={"http_options": _build_retry_http_options()},
    )


def is_transient_gemini_error(exc: Exception) -> bool:
    """Detects temporary capacity/rate-limit errors (e.g. 503 UNAVAILABLE, 429)."""
    if isinstance(exc, APIError) and getattr(exc, "code", None) in TRANSIENT_HTTP_CODES:
        return True

    msg = str(exc).upper()
    return any(
        token in msg
        for token in (
            "503",
            "UNAVAILABLE",
            "HIGH DEMAND",
            "429",
            "RESOURCE_EXHAUSTED",
            "OVERLOADED",
        )
    )


def run_with_gemini_fallback(operation: Callable[[LLM], T]) -> T:
    """Executes an LLM operation across configured Gemini models on transient 503/429 errors."""
    candidates = get_gemini_model_candidates()
    last_error: Exception | None = None

    for idx, model_name in enumerate(candidates):
        llm = get_gemini_llm(model_name=model_name)
        try:
            return operation(llm)
        except Exception as exc:
            last_error = exc
            if is_transient_gemini_error(exc) and idx < len(candidates) - 1:
                logger.warning(
                    "Model '%s' hit a transient capacity error (%s). Falling back to '%s'.",
                    model_name,
                    exc,
                    candidates[idx + 1],
                )
                continue
            raise

    if last_error is not None:
        raise last_error
    raise RuntimeError("No Gemini models configured.")
