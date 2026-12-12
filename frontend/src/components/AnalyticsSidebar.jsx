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
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          color: '#38bdf8',
          border: '1px solid rgba(56, 189, 248, 0.5)',
          borderRadius: '8px',
          padding: '9px 14px',
          fontSize: '12px',
          fontWeight: 'bold',
          cursor: 'pointer',
          zIndex: 15
        }}
      >
        📊 Field Report
      </button>
    );
  }

  const weather = analytics?.live_weather;
  const diagnosis = analytics?.crop_diagnosis;
  const breakdown = analytics?.acreage_breakdown;

  return (
    <div
      style={{
        position: 'absolute',
        top: 16,
        right: 54,
        width: '320px',
        maxHeight: 'calc(100vh - 40px)',
        overflowY: 'auto',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        color: '#f8fafc',
        padding: '14px 16px',
        borderRadius: '12px',
        border: '1px solid rgba(56, 189, 248, 0.45)',
        fontFamily: 'sans-serif',
        zIndex: 15,
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.55)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', color: '#4ade80' }}>Field Health & Weather</h3>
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

      {!analytics ? (
        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Loading field metrics...</div>
      ) : (
        <>
          {/* 1. Live Weather & Rain/Sun/Wind Card */}
          {weather && (
            <div
              style={{
                backgroundColor: 'rgba(2, 132, 199, 0.16)',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                borderRadius: '8px',
                padding: '9px 11px',
                marginBottom: '10px',
                fontSize: '11px'
              }}
            >
              <div style={{ fontWeight: 'bold', color: '#38bdf8', marginBottom: '5px' }}>
                🌦️ Live Field Weather (Real-Time)
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#f8fafc' }}>
                <span>🌡️ {weather.temp_c}°C</span>
                <span>💧 {weather.humidity_pct}%</span>
                <span>💨 {weather.wind_kmh} km/h</span>
              </div>
              <div style={{ color: '#bae6fd', marginTop: '3px' }}>🌧️ {weather.rain_forecast}</div>
              <div style={{ color: '#fde047', marginTop: '2px' }}>☀️ {weather.sunshine_forecast}</div>
              <div style={{ color: '#4ade80', marginTop: '4px', fontWeight: '600' }}>
                🚜 {weather.spray_advice}
              </div>
            </div>
          )}

          {/* 2. Crop Type, Disease Detected & Remedy */}
          {diagnosis && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(248, 113, 113, 0.45)',
                borderRadius: '8px',
                padding: '9px 11px',
                marginBottom: '10px',
                fontSize: '11px'
              }}
            >
              <div style={{ fontWeight: 'bold', color: '#fbbf24', marginBottom: '3px' }}>
                🌾 Likely Crop: <span style={{ color: '#f8fafc' }}>{diagnosis.likely_crop}</span>
              </div>
              <div style={{ fontWeight: 'bold', color: '#f87171', marginBottom: '5px' }}>
                🦠 Status: {diagnosis.disease_detected}
              </div>
              <div style={{ fontWeight: 'bold', color: '#4ade80', marginBottom: '3px' }}>
                💊 Rog Sarar Upay (Treatment):
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#e2e8f0', lineHeight: '1.45' }}>
                {diagnosis.remedy_steps.map((step, i) => (
                  <li key={i} style={{ marginBottom: '3px' }}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Acreage Breakdown */}
          {breakdown && (
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#cbd5e1', marginBottom: '5px' }}>
                Mean Stress: <strong>{analytics.mean_stress_percent}%</strong> • <strong>{analytics.total_acres} Acres</strong>
              </div>
              <div style={{ display: 'flex', height: '7px', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' }}>
                <div style={{ width: `${breakdown.healthy.percent}%`, backgroundColor: '#22c55e' }} />
                <div style={{ width: `${breakdown.moderate_stress.percent}%`, backgroundColor: '#eab308' }} />
                <div style={{ width: `${breakdown.high_risk.percent}%`, backgroundColor: '#ef4444' }} />
              </div>
              <div style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span>🟢 Healthy Canopy</span>
                <strong>{breakdown.healthy.acres} ac ({breakdown.healthy.percent}%)</strong>
              </div>
              <div style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span>🟡 Moderate Stress</span>
                <strong>{breakdown.moderate_stress.acres} ac ({breakdown.moderate_stress.percent}%)</strong>
              </div>
              <div style={{ fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
                <span>🔴 High Disease Risk</span>
                <strong>{breakdown.high_risk.acres} ac ({breakdown.high_risk.percent}%)</strong>
              </div>
            </div>
          )}

          {/* 4. Priority Scouting Cells */}
          {analytics.top_priority_zones?.length > 0 && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#cbd5e1', marginBottom: '5px' }}>
                Priority Scouting Hotspots
              </div>
              {analytics.top_priority_zones.map((z) => (
                <div
                  key={z.grid_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(239, 68, 68, 0.16)',
                    padding: '4px 8px',
                    borderRadius: '5px',
                    fontSize: '11px',
                    marginBottom: '4px'
                  }}
                >
                  <span>{z.grid_id}</span>
                  <span style={{ color: '#f87171', fontWeight: 'bold' }}>{z.stress_probability}%</span>
                </div>
              ))}
            </div>
          )}

          {/* 5. Future Hardware Ready Status */}
          <div
            style={{
              borderTop: '1px solid #334155',
              paddingTop: '7px',
              fontSize: '10px',
              color: '#94a3b8'
            }}
          >
            📡 Hardware Port Ready: Connect 4G Solar 360° PTZ Cam & ESP32 Soil Sensor anytime via <code>/api/iot-sensor-reading</code>
          </div>
        </>
      )}
    </div>
  );
}