import os
import time
import platform
import psutil
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from gemini_service import gemini_service

load_dotenv()

app = FastAPI(
    title="J.A.R.V.I.S. AI Assistant API",
    description="FastAPI Backend for JARVIS Powered by Google Gemini API",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev convenience; can be narrowed to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

START_TIME = time.time()

class MessageItem(BaseModel):
    sender: str  # 'user' or 'jarvis'
    text: str

class ChatRequest(BaseModel):
    message: str = Field(..., description="User prompt or speech text")
    history: Optional[List[MessageItem]] = Field(default=[], description="Chat history for context")

class ChatResponse(BaseModel):
    response: str
    status: str
    setup_required: bool = False
    timestamp: float = Field(default_factory=time.time)

class SystemStatusResponse(BaseModel):
    status: str = "ONLINE"
    cpu_percent: float
    memory_percent: float
    memory_used_gb: float
    memory_total_gb: float
    system_os: str
    python_version: str
    uptime_seconds: float
    gemini_key_configured: bool

@app.get("/")
def read_root():
    return {
        "system": "J.A.R.V.I.S. Core Backend",
        "status": "ONLINE",
        "protocol": "HTTP/REST",
        "instructions": "Send POST requests to /api/chat or GET to /api/system-status"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok", "timestamp": time.time()}

@app.get("/api/system-status", response_model=SystemStatusResponse)
def get_system_status():
    mem = psutil.virtual_memory()
    uptime = time.time() - START_TIME
    api_key = os.getenv("GEMINI_API_KEY", "")
    key_configured = bool(api_key and api_key != "your_actual_gemini_api_key_here")

    return SystemStatusResponse(
        status="ONLINE" if key_configured else "CONFIG_REQUIRED",
        cpu_percent=psutil.cpu_percent(interval=0.1),
        memory_percent=mem.percent,
        memory_used_gb=round(mem.used / (1024 ** 3), 2),
        memory_total_gb=round(mem.total / (1024 ** 3), 2),
        system_os=f"{platform.system()} {platform.release()}",
        python_version=platform.python_version(),
        uptime_seconds=round(uptime, 1),
        gemini_key_configured=key_configured
    )

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    if not request.message or not request.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message prompt cannot be empty Sir."
        )

    history_dict = [h.model_dump() for h in request.history] if request.history else []
    
    result = await gemini_service.generate_response(
        user_message=request.message.strip(),
        history=history_dict
    )
    
    return ChatResponse(
        response=result.get("response", "I could not process that request, Sir."),
        status=result.get("status", "success"),
        setup_required=result.get("setup_required", False)
    )

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")
    uvicorn.run("main:app", host=host, port=port, reload=True)
