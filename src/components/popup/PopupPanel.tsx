import { ReactNode, useEffect, useState } from 'react';

interface PopupPanelProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  accentColor?: string;
}

export function PopupPanel({ title, onClose, children, accentColor = 'var(--neon-cyan)' }: PopupPanelProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease',
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* Dim overlay */}
      <div
        className="absolute inset-0 bg-background/40"
        style={{ backdropFilter: 'blur(4px)' }}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        className="relative z-10 flex flex-col"
        style={{
          width: '94vw',
          maxWidth: '1600px',
          minWidth: '380px',
          height: '92vh',
          maxHeight: 'none',
          background: 'linear-gradient(135deg, hsl(230 20% 8% / 0.75), hsl(230 25% 4% / 0.6))',
          backdropFilter: 'blur(20px)',
          border: `1px solid hsl(${accentColor} / 0.2)`,
          borderRadius: '16px',
          boxShadow: `0 0 40px hsl(${accentColor} / 0.08), 0 0 80px hsl(${accentColor} / 0.04)`,
          transform: visible ? 'translateX(0) scale(1)' : 'translateX(40px) scale(0.95)',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/30">
          <h2 className="font-orbitron text-xs tracking-[0.2em] uppercase" style={{ color: `hsl(${accentColor})`, textShadow: `0 0 12px hsl(${accentColor} / 0.4)` }}>
            {title}
          </h2>
          <button
            onClick={handleClose}
            className="font-orbitron text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-lg transition-all duration-300"
            style={{
              background: `hsl(${accentColor} / 0.08)`,
              color: `hsl(${accentColor} / 0.7)`,
              border: `1px solid hsl(${accentColor} / 0.15)`,
            }}
          >
            ← BACK
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
