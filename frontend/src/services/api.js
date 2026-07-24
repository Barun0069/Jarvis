const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

/**
 * Send user prompt & history to JARVIS backend
 */
export async function sendChatMessage(message, history = []) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history: history.map(h => ({
          sender: h.sender,
          text: h.text
        }))
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || `Server error (HTTP ${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error in sendChatMessage:', error);
    return {
      response: `Connection error with JARVIS backend: ${error.message}. Please ensure the Python FastAPI server is running at http://127.0.0.1:8000.`,
      status: 'error',
      setup_required: false
    };
  }
}

/**
 * Fetch live system status (CPU, RAM, Uptime, Gemini Key status)
 */
export async function fetchSystemStatus() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/system-status`);
    if (!response.ok) throw new Error('Status endpoint failed');
    return await response.json();
  } catch (error) {
    return {
      status: 'OFFLINE',
      cpu_percent: 0,
      memory_percent: 0,
      memory_used_gb: 0,
      memory_total_gb: 0,
      system_os: 'Unknown',
      python_version: 'N/A',
      uptime_seconds: 0,
      gemini_key_configured: false
    };
  }
}
