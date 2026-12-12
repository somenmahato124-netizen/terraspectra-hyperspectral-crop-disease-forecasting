import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { GeoJsonLayer } from '@deck.gl/layers';
import 'mapbox-gl/dist/mapbox-gl.css';
import { createDiseaseHeatmapLayer } from './components/DiseaseHeatmapLayer';
import AnalyticsSidebar from './components/AnalyticsSidebar';
import LayerControls from './components/LayerControls';
import TimelineSlider from './components/TimelineSlider';
import MapSearchBar from './components/MapSearchBar';

mapboxgl.accessToken =
  import.meta.env.VITE_MAPBOX_TOKEN ||
  import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const BASE_SATELLITE_STYLE = {
  version: 8,
  sources: {
    'google-hybrid': {
      type: 'raster',
      tiles: [
        'https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
        'https://mt1.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
        'https://mt2.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
        'https://mt3.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}'
      ],
      tileSize: 256,
      maxzoom: 21,
      attribution: 'High-Res Reference ©2026 Google'
    }
  },
  layers: [
    {
      id: 'google-hybrid-layer',
      type: 'raster',
      source: 'google-hybrid',
      minzoom: 0,
      maxzoom: 22
    }
  ]
};

export default function App() {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const overlayRef = useRef(null);
  const searchMarkerRef = useRef(null);

  const [targetCoords, setTargetCoords] = useState({
    lng: 86.04575,
    lat: 23.37513,
    name: 'Mahuda, Purulia'
  });

  const [showLiveS2Photo, setShowLiveS2Photo] = useState(true);
  const [plotScale, setPlotScale] = useState(45);
  const plotScaleRef = useRef(45);
  const [selectedFieldPoint, setSelectedFieldPoint] = useState(null);

  const [analytics, setAnalytics] = useState(null);
  const [temporalScans, setTemporalScans] = useState([]);
  const [scanIndex, setScanIndex] = useState(3);
  const [riskGeoJson, setRiskGeoJson] = useState(null);
  const [farmBoundary, setFarmBoundary] = useState(null);

  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showBoundary, setShowBoundary] = useState(true);
  const [opacity, setOpacity] = useState(0.45);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState(null);

  useEffect(() => {
    plotScaleRef.current = plotScale;
    if (selectedFieldPoint) {
      analyzeClickedField(selectedFieldPoint.lng, selectedFieldPoint.lat, plotScale);
    }
  }, [plotScale]);

  useEffect(() => {
    if (temporalScans[scanIndex]) {
      setRiskGeoJson(temporalScans[scanIndex].geojson);
      setAnalytics(temporalScans[scanIndex].analytics);
      setFarmBoundary(temporalScans[scanIndex].boundary);
    }
  }, [scanIndex, temporalScans]);

  useEffect(() => {
    const m = map.current;
    if (!m || !m.isStyleLoaded()) return;

    const tileUrl = analytics?.live_tile_url;

    if (m.getLayer('sentinel2-live-layer')) {
      m.removeLayer('sentinel2-live-layer');
    }
    if (m.getSource('sentinel2-live-source')) {
      m.removeSource('sentinel2-live-source');
    }

    if (showLiveS2Photo && tileUrl) {
      m.addSource('sentinel2-live-source', {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
        maxzoom: 14
      });
      m.addLayer({
        id: 'sentinel2-live-layer',
        type: 'raster',
        source: 'sentinel2-live-source',
        paint: {
          'raster-opacity': 0.58
        }
      });
    }
  }, [analytics, showLiveS2Photo]);

  const analyzeClickedField = async (lng, lat, scaleM = plotScaleRef.current) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/auto-detect-field?lng=${lng}&lat=${lat}&scale_m=${scaleM}`
      );
      const scans = await res.json();
      setTemporalScans(scans);
      const latestIdx = scans.length - 1;
      setScanIndex(latestIdx);
      if (scans[latestIdx]) {
        setRiskGeoJson(scans[latestIdx].geojson);
        setAnalytics(scans[latestIdx].analytics);
        setFarmBoundary(scans[latestIdx].boundary);
      }
      setSidebarOpen(true);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (map.current) return;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: BASE_SATELLITE_STYLE,
      center: [targetCoords.lng, targetCoords.lat],
      zoom: 17.2,
      pitch: 0,
      bearing: 0
    });

    map.current.on('load', () => {
      overlayRef.current = new MapboxOverlay({ interleaved: false, layers: [] });
      map.current.addControl(overlayRef.current);
    });

    map.current.on('click', (e) => {
      const { lng, lat } = e.lngLat;
      const label = `Field Plot (${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E)`;
      setSelectedFieldPoint({ lng, lat });
      setTargetCoords({ lng, lat, name: label });

      if (searchMarkerRef.current) searchMarkerRef.current.remove();
      searchMarkerRef.current = new mapboxgl.Marker({ color: '#4ade80' })
        .setLngLat([lng, lat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setText(label))
        .addTo(map.current);

      analyzeClickedField(lng, lat);
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!overlayRef.current) return;

    const boundaryLayer =
      showBoundary && farmBoundary
        ? new GeoJsonLayer({
            id: 'farm-boundary-layer',
            data: farmBoundary,
            filled: false,
            stroked: true,
            getLineColor: [74, 222, 128, 255],
            getLineWidth: 4,
            lineWidthMinPixels: 3
          })
        : null;

    const heatmapLayer =
      showHeatmap && riskGeoJson
        ? createDiseaseHeatmapLayer({
            geojsonData: riskGeoJson,
            visible: showHeatmap,
            opacity,
            onHoverCell: (info) => setHoverInfo(info)
          })
        : null;

    overlayRef.current.setProps({
      layers: [boundaryLayer, heatmapLayer].filter(Boolean)
    });
  }, [riskGeoJson, farmBoundary, showHeatmap, showBoundary, opacity]);

  const handleSelectLocation = ({ lng, lat, placeName }) => {
    const shortName = placeName.split(',')[0];
    setTargetCoords({ lng, lat, name: shortName });
    if (map.current) {
      map.current.flyTo({
        center: [lng, lat],
        zoom: 17.2,
        pitch: 0,
        essential: true
      });
    }
  };

  const handleClearAnalysis = () => {
    setSelectedFieldPoint(null);
    setRiskGeoJson(null);
    setFarmBoundary(null);
    setAnalytics(null);
    setTemporalScans([]);
    setSidebarOpen(false);
    if (searchMarkerRef.current) {
      searchMarkerRef.current.remove();
      searchMarkerRef.current = null;
    }
  };

  const handleExportCsv = () => {
    if (!riskGeoJson?.features) return;
    const rows = ['grid_id,risk_level,stress_probability'];
    riskGeoJson.features.forEach((f) => {
      const { grid_id, risk_level, stress_probability } = f.properties;
      rows.push(`${grid_id},${risk_level},${stress_probability}`);
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `terraspectra_plot_analysis.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <div ref={mapContainer} style={{ width: '100%', height: '100%', cursor: 'crosshair' }} />

      <MapSearchBar
        mapboxToken={mapboxgl.accessToken}
        onSelectLocation={handleSelectLocation}
      />

      {/* Left Sidebar Flex Column */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 10,
          maxHeight: 'calc(100vh - 150px)',
          overflowY: 'auto'
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            color: '#f8fafc',
            padding: '14px 16px',
            borderRadius: '10px',
            border: '1px solid rgba(34, 197, 94, 0.45)',
            fontFamily: 'sans-serif',
            width: '265px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '18px', color: '#4ade80' }}>TerraSpectra GIS</h2>
            <span
              style={{
                backgroundColor: 'rgba(22, 163, 74, 0.25)',
                color: '#4ade80',
                border: '1px solid #22c55e',
                borderRadius: '999px',
                padding: '2px 8px',
                fontSize: '10px',
                fontWeight: 'bold'
              }}
            >
              ● LIVE S2
            </span>
          </div>

          <p style={{ margin: '4px 0 8px', fontSize: '12px', color: '#cbd5e1' }}>
            {targetCoords.name} • 3D-CNN + ViT
          </p>

          {analytics?.live_tile_url && (
            <button
              onClick={() => setShowLiveS2Photo((prev) => !prev)}
              style={{
                width: '100%',
                marginBottom: '8px',
                backgroundColor: showLiveS2Photo ? '#0284c7' : '#1e293b',
                color: '#f8fafc',
                border: '1px solid #38bdf8',
                borderRadius: '6px',
                padding: '6px 8px',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {showLiveS2Photo
                ? `🛰️ Live Sentinel-2 Photo ON (${analytics.satellite_date})`
                : '🛰️ Show Live Sentinel-2 Photo'}
            </button>
          )}

          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
            Click any field plot on map to analyze
          </div>

          <div style={{ display: 'flex', gap: '5px', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Plot Size:</span>
            {[
              { label: 'Small', val: 30 },
              { label: 'Medium', val: 50 },
              { label: 'Large', val: 85 }
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setPlotScale(opt.val)}
                style={{
                  flex: 1,
                  backgroundColor: plotScale === opt.val ? '#16a34a' : '#1e293b',
                  color: '#fff',
                  border: '1px solid #334155',
                  borderRadius: '5px',
                  padding: '4px 6px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {riskGeoJson && (
            <button
              onClick={handleClearAnalysis}
              style={{
                width: '100%',
                marginTop: '4px',
                backgroundColor: '#334155',
                color: '#f8fafc',
                border: '1px solid #64748b',
                borderRadius: '6px',
                padding: '6px',
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              Clear Selected Plot
            </button>
          )}
        </div>

        {riskGeoJson && (
          <LayerControls
            showHeatmap={showHeatmap}
            setShowHeatmap={setShowHeatmap}
            showBoundary={showBoundary}
            setShowBoundary={setShowBoundary}
            opacity={opacity}
            setOpacity={setOpacity}
          />
        )}
      </div>

      {/* Live Satellite Proof Banner */}
      {analytics?.satellite_scene_id && (
        <div
          style={{
            position: 'fixed',
            top: '64px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            color: '#e2e8f0',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            borderRadius: '999px',
            padding: '4px 14px',
            fontSize: '11px',
            fontFamily: 'sans-serif',
            zIndex: 15,
            whiteSpace: 'nowrap'
          }}
        >
          🛰️ Real Satellite Pass: <strong style={{ color: '#4ade80' }}>{analytics.satellite_date}</strong> • Cloud: <strong>{analytics.cloud_cover}%</strong> • ID: <span style={{ color: '#38bdf8' }}>{analytics.satellite_scene_id.slice(0, 24)}...</span>
        </div>
      )}

      {analytics && (
        <AnalyticsSidebar
          analytics={analytics}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen((prev) => !prev)}
        />
      )}

      {temporalScans.length > 0 && (
        <TimelineSlider
          scans={temporalScans}
          activeIndex={scanIndex}
          onChangeIndex={setScanIndex}
          onExportCsv={handleExportCsv}
        />
      )}

      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: 16,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          color: '#f8fafc',
          padding: '10px 14px',
          borderRadius: '8px',
          fontSize: '11px',
          fontFamily: 'sans-serif',
          zIndex: 10
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Early Crop Stress Risk</div>
        <div>🟢 Healthy (&lt; 35%)</div>
        <div>🟡 Moderate Stress (35% – 64%)</div>
        <div>🔴 High Disease Risk (&ge; 65%)</div>
      </div>

      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            left: hoverInfo.x + 12,
            top: hoverInfo.y + 12,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            color: '#f8fafc',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontFamily: 'sans-serif',
            pointerEvents: 'none',
            border: '1px solid #ef4444',
            zIndex: 20
          }}
        >
          <strong>{hoverInfo.object.properties.risk_level}</strong>
          <div>Cell ID: {hoverInfo.object.properties.grid_id}</div>
          <div>Stress Prob: {(hoverInfo.object.properties.stress_probability * 100).toFixed(1)}%</div>
        </div>
      )}
    </div>
  );
}