# 🌸 BloomWatch: Global Flowering Phenology

[![Live Demo](https://img.shields.io/badge/Live_Demo-View_Project-emerald?style=for-the-badge)](https://reliable-duckanoo-8392bd.netlify.app)
[![Hackathon](https://img.shields.io/badge/NASA_Space_Apps-2025-blue?style=for-the-badge)](https://www.spaceappschallenge.org/)

**BloomWatch** is an interactive, web-based dashboard designed to track, visualize, and forecast global flowering phenology. Built for the NASA Space Apps Challenge by team **The Spartans**, it provides a comprehensive view of plant growth cycles, bloom intensities, and pollinator activities across various global hotspots.

## ✨ Features

* 🗺️ **Interactive Global Map**: Dark-themed map (via CartoDB & Leaflet) plotting key agricultural and ecological bloom zones.
* ⏱️ **Time-Series Simulation**: A timeline slider to simulate seasonal changes in bloom status (NDVI) and pollinator activity from January to December.
* 📊 **Predictive Analytics**: Real-time updating charts showing bloom intensity forecasts for selected regions (via Chart.js).
* 🔍 **Location Search & Geolocation**: Instantly search for any region globally using the OpenStreetMap Nominatim API, or fly to your current location.
* 🚁 **Multi-Layer Data**: Toggle between Bloom Markers, Drone Coverage radii, and Pollinator Activity zones.
* 🌱 **Interactive Growth Cycles**: Visual breakdown of plant-specific growth stages (e.g., Almonds, Lavender, Cherry Blossoms) via a dynamic modal.

## 🏗️ System Architecture & Data Flow

```mermaid
graph TD
    %% User Interaction
    User(("🧑‍💻 User")) -->|Interacts with| UI["🖥️ User Interface"]

    %% UI Components
    subgraph Frontend [Dashboard Components]
        UI --> Map["🗺️ Leaflet Map View"]
        UI --> Controls["🎛️ Timeline & Layer Toggles"]
        UI --> Search["🔍 Search & Geolocation"]
        UI --> Charts["📊 Bloom Intensity Chart"]
    end

    %% External APIs & Services
    Search -->|Geocoding Request| Nominatim["🌐 OpenStreetMap Nominatim API"]
    Nominatim -->|Lat/Lng Data| Map
    
    Search -->|Browser GPS| Geolocation["📍 HTML5 Geolocation API"]
    Geolocation -->|User Coordinates| Map

    %% Data Management
    subgraph Data Layer [Local Mock Data Engine]
        PhenologyData[("🌱 Phenology & NDVI Data")]
        PollinatorData[("🐝 Pollinator Activity")]
        GrowthModels[("📈 Plant Growth Cycles")]
    end

    Controls -->|Month Index 0-11| PhenologyData
    Controls -->|Toggle States| PollinatorData
    
    PhenologyData -->|Status & Colors| Map
    PhenologyData -->|Intensity Forecast| Charts
    GrowthModels -->|Stage Details| UI
```
