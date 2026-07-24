# J.A.R.V.I.S. AI Assistant

An advanced, futuristic AI personal assistant built with **Google Gemini API**, **Python (FastAPI)** backend, and a **React.js** frontend featuring an Iron Man inspired Arc Reactor HUD and voice synthesis.

---

## Features

- 🧠 **Google Gemini API Integration**: Powered by Gemini models with custom J.A.R.V.I.S. system prompt persona.
- 🎙️ **Voice Recognition & Speech Output**: Hands-free voice speech-to-text dictation & natural speech synthesis playback.
- ⚛️ **Futuristic Arc Reactor HUD**: Animated core graphic with state transitions (Idle, Listening, Computing, Speaking).
- 📊 **System Telemetry**: Real-time monitor showing CPU usage, RAM utilization, system uptime, and API connection status.
- 💬 **Interactive Transcript**: Rich chat interface with suggested quick command chips and code block formatting.

---

## Setup Instructions

### 1. Prerequisites
- Python 3.9+
- Node.js 18+ and npm
- A Google Gemini API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

---

### 2. Backend Setup (Python FastAPI)

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure your Gemini API Key in `.env`:
   Open `.env` (or copy `.env.example` to `.env`) and update:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=8000
   ```

5. Start the FastAPI server:
   ```bash
   python main.py
   ```
   The backend will start running at `http://127.0.0.1:8000`.

---

### 3. Frontend Setup (React.js + Vite)

1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit `http://localhost:5173`.

---

## Architecture Overview

```
+-----------------------------------------------------------+
|                   React.js Frontend                       |
|  - ArcReactor.jsx (HUD Graphic Animation)                 |
|  - SystemDiagnostics.jsx (Telemetry CPU/RAM metrics)      |
|  - ChatPanel.jsx (Voice / Text Transcript Interface)      |
|  - Web Speech API (STT & TTS Voice Engine)                |
+-----------------------------+-----------------------------+
                              |
                     HTTP / REST Requests
                              |
+-----------------------------v-----------------------------+
|                   Python FastAPI Backend                  |
|  - main.py (REST API Endpoints: /api/chat, /status)       |
|  - gemini_service.py (Gemini 2.5 AI SDK & REST Client)    |
|  - psutil (System Telemetry Hardware Engine)              |
+-----------------------------+-----------------------------+
                              |
                     Google Gemini API
                              |
+-----------------------------v-----------------------------+
|                 Google Gemini AI Models                   |
+-----------------------------------------------------------+
```
