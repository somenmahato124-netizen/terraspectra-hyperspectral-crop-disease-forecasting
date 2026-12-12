import React, { useState } from 'react';

export default function MapSearchBar({ mapboxToken, onSelectLocation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim() || !mapboxToken) return;

    setLoading(true);
    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        query
      )}.json?access_token=${mapboxToken}&limit=5`;
      const res = await fetch(url);
      const data = await res.json();
      setResults(data.features || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (feature) => {
    const [lng, lat] = feature.center;
    onSelectLocation({ lng, lat, placeName: feature.place_name });
    setQuery(feature.place_name);
    setResults([]);
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 20,
        width: '340px',
        fontFamily: 'sans-serif'
      }}
    >
      <form
        onSubmit={handleSearch}
        style={{
          display: 'flex',
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: '1px solid rgba(56, 189, 248, 0.55)',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.4)'
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search farm, village, district..."
          style={{
            flex: 1,
            padding: '9px 12px',
            background: 'transparent',
            border: 'none',
            color: '#f8fafc',
            fontSize: '12px',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          style={{
            backgroundColor: '#0284c7',
            color: '#fff',
            border: 'none',
            padding: '0 14px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          {loading ? '...' : 'Search'}
        </button>
      </form>

      {results.length > 0 && (
        <div
          style={{
            marginTop: '6px',
            backgroundColor: 'rgba(15, 23, 42, 0.96)',
            border: '1px solid #334155',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.5)'
          }}
        >
          {results.map((item) => (
            <div
              key={item.id}
              onClick={() => handleSelect(item)}
              style={{
                padding: '8px 12px',
                fontSize: '12px',
                color: '#e2e8f0',
                cursor: 'pointer',
                borderBottom: '1px solid #1e293b'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1e293b')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              📍 {item.place_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}