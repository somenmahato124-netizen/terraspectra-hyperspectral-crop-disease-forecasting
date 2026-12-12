import React from 'react';

export default function LayerControls({
  showHeatmap,
  setShowHeatmap,
  showBoundary,
  setShowBoundary,
  opacity,
  setOpacity
}) {
  return (
    <div
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        color: '#f8fafc',
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid rgba(56, 189, 248, 0.45)',
        fontFamily: 'sans-serif',
        width: '265px',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#38bdf8', marginBottom: '8px' }}>
        GIS Layer Controls
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', marginBottom: '6px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={showHeatmap}
          onChange={(e) => setShowHeatmap(e.target.checked)}
        />
        3D Disease Risk Extrusion
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', marginBottom: '8px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={showBoundary}
          onChange={(e) => setShowBoundary(e.target.checked)}
        />
        Selected Field Boundary
      </label>

      <div style={{ fontSize: '11px', color: '#cbd5e1', display: 'flex', justifyContent: 'space-between' }}>
        <span>Heatmap Opacity</span>
        <span>{Math.round(opacity * 100)}%</span>
      </div>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={opacity}
        onChange={(e) => setOpacity(parseFloat(e.target.value))}
        style={{ width: '100%', cursor: 'pointer', marginTop: '4px' }}
      />
    </div>
  );
}