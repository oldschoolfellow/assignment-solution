import React from 'react';

export const Loader: React.FC<{ fullscreen?: boolean; label?: string }> = ({ fullscreen = false, label = 'Loading…' }) => {
  const baseStyle: React.CSSProperties = { background: 'var(--bg)', color: 'var(--text-primary)', width: '100%' };
  const wrapperStyle: React.CSSProperties = fullscreen
    ? { ...baseStyle, minHeight: '100vh', display: 'grid', placeItems: 'center' }
    : { ...baseStyle, padding: '24px', display: 'grid', placeItems: 'center' };

  return (
    <div style={wrapperStyle} aria-busy="true" aria-live="polite">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            border: '3px solid #e5e7eb',
            borderTopColor: '#3b82f6',
            animation: 'spin 1s linear infinite',
          }}
        />
        <span>{label}</span>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};


