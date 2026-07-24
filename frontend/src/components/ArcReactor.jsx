import React from 'react';

export default function ArcReactor({ status }) {
  // Status: 'idle' | 'listening' | 'processing' | 'speaking'
  
  const getGlowColor = () => {
    switch (status) {
      case 'listening': return 'var(--gold-glow)';
      case 'processing': return 'var(--blue-accent)';
      case 'speaking': return 'var(--cyan-bright)';
      default: return 'var(--cyan-dim)';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'listening': return 'LISTENING...';
      case 'processing': return 'COMPUTING...';
      case 'speaking': return 'VOICE ACTIVE';
      default: return 'JARVIS ONLINE';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div 
        className="relative w-48 h-48 md:w-56 md:h-56 flex items-center justify-center rounded-full transition-all duration-500"
        style={{
          boxShadow: `0 0 35px ${getGlowColor()}, inset 0 0 25px ${getGlowColor()}`
        }}
      >
        {/* Outer Rotating HUD Ring */}
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400 opacity-60 animate-spin-slow" />
        
        {/* Inner Counter-Rotating Segments */}
        <div className="absolute inset-3 rounded-full border border-cyan-300 opacity-40 animate-spin-reverse" />
        
        {/* Tech Segment Lines */}
        <div className="absolute inset-6 rounded-full border-2 border-cyan-500/30 flex items-center justify-center">
          <div className="w-full h-0.5 bg-cyan-400/20 absolute transform rotate-0" />
          <div className="w-full h-0.5 bg-cyan-400/20 absolute transform rotate-45" />
          <div className="w-full h-0.5 bg-cyan-400/20 absolute transform rotate-90" />
          <div className="w-full h-0.5 bg-cyan-400/20 absolute transform rotate-135" />
        </div>

        {/* Center Glowing Arc Core */}
        <div 
          className="w-20 h-20 md:w-24 md:h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 z-10"
          style={{
            background: `radial-gradient(circle, ${getGlowColor()} 0%, rgba(3, 7, 18, 0.9) 80%)`,
            boxShadow: `0 0 40px ${getGlowColor()}`
          }}
        >
          <div className="w-8 h-8 rounded-full border-2 border-white/80 animate-ping opacity-75" />
        </div>
      </div>

      {/* Status HUD Sub-caption */}
      <div className="mt-4 text-center">
        <span 
          className="hud-title text-sm tracking-widest font-semibold px-3 py-1 rounded-full border border-cyan-500/40 bg-cyan-950/40"
          style={{ color: getGlowColor() }}
        >
          {getStatusText()}
        </span>
      </div>
    </div>
  );
}
