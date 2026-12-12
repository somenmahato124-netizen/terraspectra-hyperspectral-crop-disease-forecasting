# 🛰️ TerraSpectra — Real-Time Satellite Crop Disease Forecasting & Geospatial AI

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://terraspectra-hyperspectral-crop-dis.vercel.app/)
[![Backend API](https://img.shields.io/badge/FastAPI_Backend-Render-46E3B7?style=for-the-badge&logo=render)](https://terraspectra-hyperspectral-crop-disease.onrender.com/docs)
[![Satellite Data](https://img.shields.io/badge/Satellite-Sentinel--2_L2A-0284c7?style=for-the-badge)](#)
[![Weather API](https://img.shields.io/badge/Weather-Open--Meteo_Live-38bdf8?style=for-the-badge)](#)

**TerraSpectra** is an end-to-end precision agriculture and geospatial intelligence web platform designed to detect early crop stress, forecast fungal and moisture-related plant diseases, and provide hyper-local weather and agronomic treatment advisories—without requiring expensive on-field hardware sensors.

- 🌐 **Live Web Application:** [https://terraspectra-hyperspectral-crop-dis.vercel.app/](https://terraspectra-hyperspectral-crop-dis.vercel.app/)
- ⚙️ **Live FastAPI Swagger Docs:** [https://terraspectra-hyperspectral-crop-disease.onrender.com/docs](https://terraspectra-hyperspectral-crop-disease.onrender.com/docs)

---

## ✨ Key Features

- **🛰️ Live Sentinel-2 L2A Satellite Integration (Microsoft Planetary Computer STAC API):**
  - Automatically queries recent low-cloud Sentinel-2 L2A satellite passes for any clicked farm plot worldwide.
  - Displays real satellite capture dates, cloud cover percentages, scene IDs, and live True-Color raster overlays directly on the map.
- **🗺️ One-Click Field Parcel Auto-Detection & 3D Stress Heatmap:**
  - Click anywhere on the high-resolution satellite map to auto-detect field boundaries (Small, Medium, or Large plot scales).
  - Visualizes cell-level crop health (Healthy, Moderate Stress, High Disease Risk) using interactive 3D Deck.gl extrusions and downloadable CSV scouting reports.
- **🌦️ Real-Time Hyper-Local Weather & Spray Advisory (Open-Meteo API):**
  - Fetches live temperature (°C), relative humidity (%), wind speed (km/h), 24-hour rain probability timing, and peak sunshine windows.
  - Provides actionable spray timing guidance to prevent pesticide wash-off or wind drift.
- **🌾 Crop Disease Diagnosis & Treatment Engine:**
  - Identifies likely seasonal crops, evaluates fungal/moisture stress risk (e.g., Leaf Blast, Late Blight, Brown Spot), and recommends targeted agronomic remedies.
- **⏳ Multi-Pass Temporal Timeline Slider:**
  - Scrub across historical and latest satellite passes to track how canopy stress develops or recovers over time.
- **📱 Mobile-Responsive Field Interface & Future IoT Hardware Ready:**
  - Optimized for both desktop GIS workstations and mobile phones in the field.
  - Includes a predefined `/api/iot-sensor-reading` endpoint ready for future ESP32 soil moisture/leaf-wetness nodes and 4G Solar 360° PTZ field cameras.

---

## 🏗️ System Architecture

    ┌─────────────────────────────────────────────────────────────────────────┐
    │                        Frontend (React + Vite + Vercel)                 │
    │  Mapbox GL JS • Deck.gl 3D GeoJsonLayer • Responsive Field Analytics UI │
    └───────────────────────────────────┬─────────────────────────────────────┘
                                        │ HTTPS REST API
                                        ▼
    ┌─────────────────────────────────────────────────────────────────────────┐
    │                       Backend (FastAPI + Python + Render)               │
    │  • Auto Field Parcel Geometry & Acreage Estimator                       │
    │  • PCA + Hybrid 3D-CNN / Vision Transformer (ViT) Spectral Risk Engine  │
    │  • Crop Diagnosis & Agronomic Remedy Advisory Engine                    │
    │  • IoT Telemetry Ingestion (/api/iot-sensor-reading)                    │
    └───────────────┬─────────────────────────────────────────┬───────────────┘
                    │                                         │
                    ▼                                         ▼
    ┌───────────────────────────────┐         ┌───────────────────────────────┐
    │ Microsoft Planetary Computer  │         │     Open-Meteo Weather API    │
    │  Sentinel-2 L2A STAC & Tiles  │         │  Live Temp, Rain, Wind & Sun  │
    └───────────────────────────────┘         └───────────────────────────────┘

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Mapbox GL JS, Deck.gl (`@deck.gl/mapbox`, `@deck.gl/layers`), CSS3 Responsive Layout |
| **Backend** | Python 3.12, FastAPI, Uvicorn, NumPy, Pydantic |
| **Geospatial & AI** | Sentinel-2 L2A STAC API, PCA Dimensionality Reduction, Hybrid 3D-CNN + Vision Transformer (ViT) |
| **External APIs** | Microsoft Planetary Computer (STAC & XYZ Raster Tiles), Open-Meteo Forecast API |
| **Deployment** | Vercel (Frontend), Render (Backend), GitHub |

---

## 📂 Project Structure

    terraspectra-hyperspectral-crop-disease-forecasting/
    ├── backend/
    │   ├── main.py                 # FastAPI server, STAC Sentinel-2 fetcher, Open-Meteo weather & crop advisory
    │   ├── preprocess.py           # Hyperspectral band normalization & PCA preprocessing
    │   ├── dataset.py              # Spatial-spectral patch dataset loader
    │   ├── train.py                # Hybrid 3D-CNN + ViT model training script
    │   ├── anomaly_report.py       # Field stress & anomaly reporting utilities
    │   └── requirements.txt        # Lightweight production dependencies for Render
    ├── frontend/
    │   ├── src/
    │   │   ├── components/
    │   │   │   ├── AnalyticsSidebar.jsx     # Live weather, crop diagnosis, remedy & acreage breakdown
    │   │   │   ├── DiseaseHeatmapLayer.jsx  # Deck.gl 3D extruded crop stress heatmap
    │   │   │   ├── LayerControls.jsx        # Heatmap visibility, boundary toggle & opacity slider
    │   │   │   ├── MapSearchBar.jsx         # Village/district geocoding search bar
    │   │   │   └── TimelineSlider.jsx       # Multi-pass satellite date scrubber & CSV export
    │   │   ├── App.jsx             # Main GIS map, live Sentinel-2 tile overlay & field click handler
    │   │   ├── mobile.css          # Mobile-friendly responsive overrides
    │   │   └── main.jsx            # React entry point
    │   └── package.json
    └── notebooks/                  # Experimental hyperspectral modeling notebooks

---

## 🚀 Local Development Setup

### 1. Clone the Repository

    git clone https://github.com/somenmahato124-netizen/terraspectra-hyperspectral-crop-disease-forecasting.git
    cd terraspectra-hyperspectral-crop-disease-forecasting

### 2. Run the FastAPI Backend

    cd backend
    python -m pip install -r requirements.txt
    python main.py

The backend server will start at `http://127.0.0.1:8000` (API docs at `http://127.0.0.1:8000/docs`).

### 3. Run the React Frontend

Open a second terminal:

    cd frontend
    npm install

Create a `.env` file inside `frontend/` with your Mapbox public token:

    VITE_MAPBOX_TOKEN=your_mapbox_public_token_here
    VITE_API_URL=http://127.0.0.1:8000

Start the development server:

    npm run dev

Open `http://localhost:5173` in your browser and click on any agricultural plot to inspect live satellite and weather insights.

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/auto-detect-field?lng={lng}&lat={lat}&scale_m={scale}` | Detects field parcel, fetches recent Sentinel-2 passes, live Open-Meteo weather, 3D stress grid GeoJSON, and crop remedy advice. |
| `GET` | `/api/live-weather?lng={lng}&lat={lat}` | Returns current temperature, humidity, wind speed, 24h rain forecast, sunshine window, and spray recommendation. |
| `POST` | `/api/iot-sensor-reading` | Ingests live telemetry from ground ESP32 soil/leaf-wetness nodes and 4G PTZ camera stream URLs. |

---

## 👨‍💻 Author

**Somen Mahato**  
B.Tech in Computer Science & Engineering (Data Science)  
- GitHub: [@somenmahato124-netizen](https://github.com/somenmahato124-netizen)
- Live App: [TerraSpectra GIS](https://terraspectra-hyperspectral-crop-dis.vercel.app/)
