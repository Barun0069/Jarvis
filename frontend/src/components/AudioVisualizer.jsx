import React from 'react';

export default function AudioVisualizer({ isActive, color = 'var(--cyan-bright)' }) {
  const bars = Array.from({ length: 16 });

  return (
    <div className="flex items-center justify-center gap-1.5 h-12 px-4 py-2 bg-slate-950/60 rounded-lg border border-cyan-500/20">
      {bars.map((_, index) => {
        // Randomize delays for realistic wave feel
        const delay = (index % 5) * 0.15;
        const duration = 0.6 + (index % 4) * 0.2;
        
        return (
          <div
            key={index}
            className="w-1.5 bg-cyan-400 rounded-full transition-all"
            style={{
              backgroundColor: isActive ? color : 'rgba(56, 189, 248, 0.2)',
              boxShadow: isActive ? `0 0 8px ${color}` : 'none',
              height: isActive ? '100%' : '6px',
              animation: isActive ? `wave-bar ${duration}s ease-in-out ${delay}s infinite` : 'none'
            }}
          />
        );
      })}
    </div>
  );
}
