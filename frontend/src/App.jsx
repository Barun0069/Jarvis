import React, { useState, useEffect, useRef } from 'react';
import ArcReactor from './components/ArcReactor';
import AudioVisualizer from './components/AudioVisualizer';
import SystemDiagnostics from './components/SystemDiagnostics';
import ChatPanel from './components/ChatPanel';
import { sendChatMessage, fetchSystemStatus } from './services/api';
import { Shield, Sparkles, Radio, AlertCircle } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [systemInfo, setSystemInfo] = useState({
    status: 'CONNECTING',
    cpu_percent: 0,
    memory_percent: 0,
    memory_used_gb: 0,
    memory_total_gb: 0,
    system_os: 'Checking...',
    python_version: '...',
    uptime_seconds: 0,
    gemini_key_configured: false
  });

  const recognitionRef = useRef(null);

  // Poll system diagnostics telemetry
  useEffect(() => {
    const updateDiagnostics = async () => {
      const data = await fetchSystemStatus();
      setSystemInfo(data);
    };

    updateDiagnostics();
    const interval = setInterval(updateDiagnostics, 5000);
    return () => clearInterval(interval);
  }, []);

  // Web Speech Recognition Setup (STT)
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Speech Synthesis Helper (TTS)
  const speakText = (text) => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;

    // Clean text of markdown for speaking
    const cleanedText = text
      .replace(/```[\s\S]*?```/g, 'Code block omitted.')
      .replace(/[*#_~`]/g, '');

    window.speechSynthesis.cancel(); // Stop any ongoing speech
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.rate = 1.0;
    utterance.pitch = 0.95;

    // Attempt to pick a smooth English voice if available
    const voices = window.speechSynthesis.getVoices();
    const jarvisVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Daniel') || v.lang.startsWith('en'));
    if (jarvisVoice) utterance.voice = jarvisVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim() || isProcessing) return;

    const userMsg = { sender: 'user', text };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setIsProcessing(true);

    try {
      const responseData = await sendChatMessage(text, updatedHistory);
      const jarvisReply = responseData.response || "No response received from core intelligence.";

      setMessages(prev => [...prev, { sender: 'jarvis', text: jarvisReply }]);
      
      // Trigger voice playback
      speakText(jarvisReply);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        sender: 'jarvis', 
        text: `System Alert: An unexpected error occurred while communicating with the backend.` 
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const getReactorStatus = () => {
    if (isListening) return 'listening';
    if (isProcessing) return 'processing';
    if (isSpeaking) return 'speaking';
    return 'idle';
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-3 md:p-6 max-w-7xl mx-auto w-full">
      {/* HUD Header */}
      <header className="hud-panel p-4 mb-4 flex items-center justify-between border-b border-cyan-500/30">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
            <Shield className="w-6 h-6 animate-pulse text-cyan-400" />
          </div>
          <div>
            <h1 className="hud-title text-lg md:text-xl font-bold tracking-widest text-cyan-300">
              J.A.R.V.I.S.
            </h1>
            <p className="text-xs text-slate-400 hud-mono">
              Just A Rather Very Intelligent System • Gemini Core v2.5
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-cyan-500/20 text-xs hud-mono">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-ping" />
            <span className="text-cyan-300">NEURAL LINK ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Warning banner if Gemini key is missing */}
      {!systemInfo.gemini_key_configured && (
        <div className="mb-4 p-3 bg-amber-950/80 border border-amber-500/50 rounded-xl text-amber-200 text-xs flex items-center justify-between gap-2 hud-mono">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>
              <strong>CONFIG ALERT:</strong> Gemini API key is missing. Add your <code className="bg-amber-900/60 px-1 py-0.5 rounded text-amber-300">GEMINI_API_KEY</code> to <code className="bg-amber-900/60 px-1 py-0.5 rounded text-amber-300">backend/.env</code> to unlock live AI responses.
            </span>
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Left Column: Arc Reactor Core & Telemetry */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="hud-panel p-4 flex flex-col items-center justify-center min-h-[300px]">
            <ArcReactor status={getReactorStatus()} />
            <div className="w-full mt-4">
              <AudioVisualizer isActive={isSpeaking || isListening || isProcessing} />
            </div>
          </div>

          <SystemDiagnostics systemInfo={systemInfo} />
        </div>

        {/* Right Column: Chat Transcript & Command Input */}
        <div className="lg:col-span-7 flex flex-col">
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            isListening={isListening}
            onToggleListening={handleToggleListening}
            ttsEnabled={ttsEnabled}
            onToggleTTS={() => setTtsEnabled(!ttsEnabled)}
            isProcessing={isProcessing}
          />
        </div>
      </main>

      {/* HUD Footer */}
      <footer className="mt-4 text-center text-xs text-slate-500 hud-mono py-2 border-t border-cyan-500/10">
        J.A.R.V.I.S. Artificial Intelligence Platform • Built with React.js & Python FastAPI • Powered by Google Gemini
      </footer>
    </div>
  );
}
