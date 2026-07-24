import os
import logging
from typing import List, Dict, Any, Optional
import httpx
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("jarvis.gemini")

JARVIS_SYSTEM_PROMPT = (
    "You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), an advanced AI assistant created to assist the user. "
    "Your tone is polite, highly articulate, intelligent, calm, resourceful, and slightly witty, reminiscent of Iron Man's AI assistant. "
    "Address the user respectfully (e.g., 'Sir' or 'Boss'). "
    "Provide clear, concise, accurate, and structured answers. "
    "For short conversational queries, keep responses crisp and suitable for text-to-speech voice playback. "
    "When explaining technical topics or writing code, provide clean, well-formatted markdown."
)

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.model_name = os.getenv("GEMINI_MODEL", "gemini-flash-latest")
        self.history: List[Dict[str, str]] = []

    def get_api_key( me ) -> str:
        return me.api_key or os.getenv("GEMINI_API_KEY", "")

    async def generate_response(self, user_message: str, history: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
        api_key = self.get_api_key()
        
        # Fallback response if API key is not configured yet
        if not api_key or api_key == "your_gemini_api_key_here":
            return {
                "response": (
                    "Greetings Sir. I am JARVIS, fully initialized and ready. "
                    "However, it appears my Gemini API Key is not yet configured in the backend `.env` file. "
                    "Please add your `GEMINI_API_KEY` to enable my full artificial intelligence capabilities."
                ),
                "status": "warning",
                "setup_required": True
            }

        # Try using google.genai / google.generativeai if installed, otherwise fallback to REST API
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel(
                model_name=self.model_name,
                system_instruction=JARVIS_SYSTEM_PROMPT
            )
            
            # Format chat history for SDK if provided
            contents = []
            if history:
                for item in history:
                    role = "user" if item.get("sender") == "user" else "model"
                    contents.append({"role": role, "parts": [item.get("text", "")]})
            
            contents.append({"role": "user", "parts": [user_message]})

            response = model.generate_content(contents)
            reply_text = response.text if response and hasattr(response, 'text') else "I apologize Sir, I received an empty response."
            
            return {
                "response": reply_text,
                "status": "success",
                "setup_required": False
            }
            
        except Exception as sdk_err:
            logger.warning(f"SDK call failed, attempting direct REST fallback: {sdk_err}")
            return await self._call_rest_api(user_message, history, api_key)

    async def _call_rest_api(self, user_message: str, history: Optional[List[Dict[str, str]]], api_key: str) -> Dict[str, Any]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={api_key}"
        
        contents = []
        # System instruction
        contents.append({
            "role": "user",
            "parts": [{"text": f"System Directive: {JARVIS_SYSTEM_PROMPT}"}]
        })
        contents.append({
            "role": "model",
            "parts": [{"text": "Understood, Sir. Systems active and standing by."}]
        })
        
        if history:
            for item in history:
                role = "user" if item.get("sender") == "user" else "model"
                contents.append({
                    "role": role,
                    "parts": [{"text": item.get("text", "")}]
                })
                
        contents.append({
            "role": "user",
            "parts": [{"text": user_message}]
        })

        payload = {"contents": contents}
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                res = await client.post(url, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        text = "".join([p.get("text", "") for p in parts])
                        return {
                            "response": text or "Response generated successfully, Sir.",
                            "status": "success",
                            "setup_required": False
                        }
                
                error_msg = f"Gemini API returned status code {res.status_code}: {res.text}"
                logger.error(error_msg)
                return {
                    "response": f"I encountered an issue communicating with my core intelligence servers (HTTP {res.status_code}). Please verify your Gemini API key.",
                    "status": "error",
                    "error_details": res.text,
                    "setup_required": False
                }
            except Exception as e:
                logger.error(f"HTTP request error: {e}")
                return {
                    "response": f"Network anomaly detected while connecting to Gemini servers: {str(e)}",
                    "status": "error",
                    "setup_required": False
                }

gemini_service = GeminiService()
