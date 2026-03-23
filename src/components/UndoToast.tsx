// components/UndoToast.tsx
// Self-destructing toast with an animated countdown bar and Undo action.
// Design: utilitarian/editorial — monospace accents, sharp geometry, no fluff.

import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';

interface UndoToastProps {
  message: string;
  duration?: number; // ms, default 8000
  onUndo: () => void;
  onExpire: () => void;
  onDismiss: () => void;
}

export default function UndoToast({
  message,
  duration = 8000,
  onUndo,
  onExpire,
  onDismiss,
}: UndoToastProps) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const expiredRef = useRef(false);

  // Animate in
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  // Progress bar countdown using rAF for smooth animation
  useEffect(() => {
    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const elapsed = now - startRef.current;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpire();
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [duration, onExpire]);

  const handleUndo = () => {
    expiredRef.current = true; // Prevent expire callback
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    onUndo();
  };

  const handleDismiss = () => {
    expiredRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    onDismiss();
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: visible ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(120%)',
        transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        zIndex: 9999,
        minWidth: '340px',
        maxWidth: '480px',
        width: 'calc(100vw - 48px)',
      }}
    >
      <div
        style={{
          background: '#18181b',
          border: '1px solid #3f3f46',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.32), 0 2px 8px rgba(0,0,0,0.16)',
        }}
      >
        {/* Content row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 16px',
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: 'rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          </div>

          {/* Message */}
          <span
            style={{
              flex: 1,
              color: '#e4e4e7',
              fontSize: '13.5px',
              fontWeight: 500,
              lineHeight: '1.4',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {message}
          </span>

          {/* Undo button */}
          <button
            onClick={handleUndo}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              background: 'rgba(99,102,241,0.15)',
              border: '1px solid rgba(99,102,241,0.4)',
              borderRadius: '6px',
              color: '#a5b4fc',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'DM Mono', monospace",
              letterSpacing: '0.02em',
              transition: 'background 0.15s, border-color 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(99,102,241,0.28)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(99,102,241,0.15)';
            }}
          >
            <RotateCcw size={12} />
            UNDO
          </button>

          {/* Dismiss */}
          <button
            onClick={handleDismiss}
            style={{
              padding: '4px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#71717a',
              display: 'flex',
              alignItems: 'center',
              borderRadius: '4px',
              transition: 'color 0.15s',
            }}
            aria-label="Dismiss"
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#e4e4e7'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#71717a'; }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Progress bar */}
        <div style={{ height: '3px', background: '#27272a' }}>
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              transition: 'none',
              borderRadius: '0 2px 2px 0',
            }}
          />
        </div>
      </div>
    </div>
  );
}