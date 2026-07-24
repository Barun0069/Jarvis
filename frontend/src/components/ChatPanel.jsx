import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Bot, User, Sparkles, Terminal } from 'lucide-react';

export default function ChatPanel({
  messages,
  onSendMessage,
  isListening,
  onToggleListening,
  ttsEnabled,
  onToggleTTS,
  isProcessing
}) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    "JARVIS, introduce yourself.",
    "Give me a system diagnostic report.",
    "Help me write a Python FastAPI endpoint.",
    "Explain quantum computing in simple terms."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim() && !isProcessing) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleChipClick = (prompt) => {
    if (!isProcessing) {
      onSendMessage(prompt);
    }
  };

  return (
    <div className="hud-panel flex flex-col h-[520px] md:h-[600px] w-full">
      {/* HUD Panel Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-cyan-500/20 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <h2 className="hud-title text-sm text-cyan-300 font-semibold tracking-wider">
            Command Stream & Transcript
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* TTS Speech Synthesis Toggle Button */}
          <button
            onClick={onToggleTTS}
            title={ttsEnabled ? "Disable Voice Playback" : "Enable Voice Playback"}
            className={`p-1.5 rounded border transition-all text-xs flex items-center gap-1 ${
              ttsEnabled
                ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            <span className="hidden sm:inline hud-mono">{ttsEnabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
          </button>
        </div>
      </div>

      {/* Transcript Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 gap-3">
            <div className="p-4 rounded-full bg-cyan-950/30 border border-cyan-500/20">
              <Bot className="w-10 h-10 text-cyan-400 animate-pulse" />
            </div>
            <p className="text-sm font-medium text-cyan-200">
              Greetings, Sir. J.A.R.V.I.S. is online and awaiting your command.
            </p>
            <p className="text-xs text-slate-400 max-w-sm">
              Use voice dictation or type your query below to begin interacting with the Gemini neural engine.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`p-2 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-blue-950 border border-blue-500/40 text-blue-300'
                    : 'bg-cyan-950 border border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.15)]'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Content */}
              <div
                className={`max-w-[82%] p-3.5 rounded-xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-blue-950/60 border border-blue-500/30 text-blue-50 rounded-tr-none'
                    : 'bg-slate-900/80 border border-cyan-500/30 text-slate-100 rounded-tl-none shadow-lg'
                }`}
              >
                <div className="text-[10px] hud-mono font-bold tracking-wider mb-1 text-slate-400">
                  {msg.sender === 'user' ? 'USER REQUEST' : 'J.A.R.V.I.S.'}
                </div>
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-300 shrink-0">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900/80 border border-cyan-500/30 px-4 py-2.5 rounded-xl text-xs text-cyan-300 hud-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>Analyzing query via Gemini core...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="px-4 py-2 border-t border-cyan-500/10 bg-slate-950/30 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] hud-mono text-cyan-400 font-bold shrink-0">SUGGESTIONS:</span>
        {suggestedPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleChipClick(prompt)}
            disabled={isProcessing}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-900/80 border border-cyan-500/20 text-slate-300 hover:text-cyan-300 hover:border-cyan-400 transition-all shrink-0 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form & Speech Button */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-950/60 border-t border-cyan-500/20 flex items-center gap-2">
        {/* Mic Speech-to-Text Button */}
        <button
          type="button"
          onClick={onToggleListening}
          title={isListening ? "Stop Voice Input" : "Start Voice Input"}
          className={`p-3 rounded-xl border transition-all ${
            isListening
              ? 'bg-amber-950 border-amber-500 text-amber-400 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.4)]'
              : 'bg-slate-900 border-cyan-500/30 text-cyan-400 hover:bg-cyan-950 hover:border-cyan-400'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Text Input Box */}
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isListening ? "Listening to your voice..." : "Type your command for JARVIS..."}
          disabled={isProcessing}
          className="flex-1 bg-slate-900/90 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="p-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] disabled:shadow-none"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
