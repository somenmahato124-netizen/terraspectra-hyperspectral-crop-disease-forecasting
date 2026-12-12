import React from 'react';

export default function TimelineSlider({ scans, activeIndex, onChangeIndex, onExportCsv }) {
  if (!scans || scans.length === 0) return null;

  const activeStage = scans[activeIndex] || scans[scans.length - 1];

  const formatTickLabel = (s) => {
    if (s.stage_id === 'current') return 'Latest';
    const match = s.label && s.label.match(/\((\d{4}-\d{2}-\d{2})\)/);
    if (match) return match[1].slice(5); // MM-DD
    return s.stage_id.replace('w_minus_', '-') + 'w';
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        color: '#f8fafc',
        padding: '12px 20px',
        borderRadius: '12px',
        border: '1px solid rgba(56, 189, 248, 0.45)',
        fontFamily: 'sans-serif',
        zIndex: 15,
        minWidth: '380px',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#38bdf8' }}>
          🛰️ {activeStage.label}
        </span>
        <button
          onClick={onExportCsv}
          style={{
            backgroundColor: '#0284c7',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          ⬇ Export CSV
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={scans.length - 1}
        step={1}
        value={activeIndex}
        onChange={(e) => onChangeIndex(parseInt(e.target.value, 10))}
        style={{ width: '100%', cursor: 'pointer' }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
        {scans.map((s, idx) => (
          <span key={s.stage_id} style={{ color: idx === activeIndex ? '#4ade80' : '#94a3b8' }}>
            {formatTickLabel(s)}
          </span>
        ))}
      </div>
    </div>
  );
}