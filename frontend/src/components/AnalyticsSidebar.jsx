import React from 'react';

export default function AnalyticsSidebar({ analytics, isOpen, onToggle }) {
  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        style={{
          position: 'absolute',
          top: 16,
          right: 54,
          zIndex: 15,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          color: '#4ade80',
          border: '1px solid rgba(74, 222, 128, 0.45)',
          borderRadius: '8px',
          padding: '8px 14px',
          fontSize: '12px',
          fontWeight: '600',
          cursor: 'pointer'
        }}
      >
        📊 Analytics
      </button>
    );
  }

  const breakdown = analytics?.acreage_breakdown;

  return (
    <div
      style={{
        position: 'absolute',
        top: 16,
        right: 54,
        width: '310px',
        maxHeight: '85vh',
        overflowY: 'auto',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        color: '#f8fafc',
        borderRadius: '12px',
        border: '1px solid rgba(51, 65, 85, 0.9)',
        padding: '16px',
        fontFamily: 'sans-serif',
        zIndex: 15,
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.45)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', color: '#4ade80' }}>Agronomic Risk Analytics</h3>
        <button
          onClick={onToggle}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>
      </div>

      {!breakdown ? (
        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Loading spectral risk metrics...</div>
      ) : (
        <>
          <div style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '10px' }}>
            Mean Canopy Stress: <strong>{analytics.mean_stress_percent}%</strong> • {analytics.total_acres} Acres
          </div>

          <div style={{ display: 'flex', height: '10px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px' }}>
            <div style={{ width: `${breakdown.healthy.percent}%`, backgroundColor: '#22c55e' }} />
            <div style={{ width: `${breakdown.moderate_stress.percent}%`, backgroundColor: '#facc15' }} />
            <div style={{ width: `${breakdown.high_risk.percent}%`, backgroundColor: '#ef4444' }} />
          </div>

          <div style={{ display: 'grid', gap: '8px', fontSize: '12px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>🟢 Healthy Canopy</span>
              <strong>{breakdown.healthy.acres} ac ({breakdown.healthy.percent}%)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>🟡 Moderate Stress</span>
              <strong>{breakdown.moderate_stress.acres} ac ({breakdown.moderate_stress.percent}%)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>🔴 High Disease Risk</span>
              <strong>{breakdown.high_risk.acres} ac ({breakdown.high_risk.percent}%)</strong>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(30, 41, 59, 0.85)',
              padding: '10px',
              borderRadius: '8px',
              borderLeft: '3px solid #f59e0b',
              fontSize: '11px',
              lineHeight: '1.45',
              marginBottom: '12px'
            }}
          >
            <div style={{ fontWeight: 'bold', color: '#fbbf24', marginBottom: '4px' }}>
              Spectral Signature: {analytics.dominant_spectral_band}
            </div>
            {analytics.agronomic_advisory}
          </div>

          {analytics.top_priority_zones?.length > 0 && (
            <div style={{ fontSize: '11px' }}>
              <div style={{ fontWeight: 'bold', color: '#cbd5e1', marginBottom: '6px' }}>Top Priority Scouting Cells</div>
              {analytics.top_priority_zones.map((zone) => (
                <div
                  key={zone.grid_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 8px',
                    backgroundColor: 'rgba(239, 68, 68, 0.14)',
                    borderRadius: '4px',
                    marginBottom: '4px'
                  }}
                >
                  <span>{zone.grid_id}</span>
                  <span style={{ color: '#f87171', fontWeight: 'bold' }}>{zone.stress_probability}%</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}