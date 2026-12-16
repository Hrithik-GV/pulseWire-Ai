from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.connection import client
from routes.news import router as news_router
from routes.workflows import router as workflow_router
from routes.publishing import router as publishing_router


app = FastAPI(title="PulseWire AI Backend", version="0.1.0")

# Allow React frontend (Vite default port 5173) to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(news_router)
app.include_router(workflow_router)
app.include_router(publishing_router)
@app.get("/health")
def health_check():
    """Verifies FastAPI and MongoDB Atlas connectivity."""
    client.admin.command("ping")
    return {"status": "ok", "database": "connected"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)