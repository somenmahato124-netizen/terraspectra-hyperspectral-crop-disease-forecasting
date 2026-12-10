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
        position: 'absolute',
        top: 175,
        left: 16,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        color: '#f8fafc',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid rgba(51, 65, 85, 0.85)',
        fontFamily: 'sans-serif',
        fontSize: '12px',
        zIndex: 10,
        minWidth: '240px'
      }}
    >
      <div style={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '8px' }}>GIS Layer Controls</div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={showHeatmap}
          onChange={(e) => setShowHeatmap(e.target.checked)}
        />
        <span>3D Disease Risk Extrusion</span>
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={showBoundary}
          onChange={(e) => setShowBoundary(e.target.checked)}
        />
        <span>Sector A Farm Boundary</span>
      </label>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
          <span>Heatmap Opacity</span>
          <span>{Math.round(opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.2"
          max="1.0"
          step="0.05"
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
          style={{ width: '100%', marginTop: '4px', cursor: 'pointer' }}
        />
      </div>
    </div>
  );
}