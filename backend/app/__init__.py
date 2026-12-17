from main import app

# Support `uvicorn app:main` (common typo for `uvicorn main:app`) as well as `uvicorn app:app`.
main = app

__all__ = ["app", "main"]
