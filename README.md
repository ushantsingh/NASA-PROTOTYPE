# 🌸 BloomWatch: Global Flowering Phenology

[![Live Demo](https://img.shields.io/badge/Live_Demo-View_Project-emerald?style=for-the-badge)](https://reliable-duckanoo-8392bd.netlify.app)
[![Hackathon](https://img.shields.io/badge/NASA_Space_Apps-2025-blue?style=for-the-badge)](https://www.spaceappschallenge.org/)

**BloomWatch** is an interactive, web-based dashboard designed to track, visualize, and forecast global flowering phenology. Built for the NASA Space Apps Challenge by team **The Spartans**, it provides a comprehensive view of plant growth cycles, bloom intensities, and pollinator activities across various global hotspots.

---

## ✨ Features

* 🗺️ **Interactive Global Map**: Dark-themed map (via CartoDB & Leaflet) plotting key agricultural and ecological bloom zones.
* ⏱️ **Time-Series Simulation**: A timeline slider to simulate seasonal changes in bloom status (NDVI) and pollinator activity from January to December.
* 📊 **Predictive Analytics**: Real-time updating charts showing bloom intensity forecasts for selected regions (via Chart.js).
* 🔍 **Location Search & Geolocation**: Instantly search for any region globally using the OpenStreetMap Nominatim API, or fly to your current location.
* 🚁 **Multi-Layer Data**: Toggle between Bloom Markers, Drone Coverage radii, and Pollinator Activity zones.
* 🌱 **Interactive Growth Cycles**: Visual breakdown of plant-specific growth stages (e.g., Almonds, Lavender, Cherry Blossoms) via a dynamic modal.

---

## 🏗️ System Architecture & Data Flow

```mermaid
graph TD
    %% User Interaction
    User((🧑‍💻 User)) -->|Interacts with| UI[🖥️ User Interface]
    
    %% UI Components
    subgraph Frontend [Dashboard Components]
        UI --> Map[🗺️ Leaflet Map View]
        UI --> Controls[🎛️ Timeline & Layer Toggles]
        UI --> Search[🔍 Search & Geolocation]
        UI --> Charts[📊 Bloom Intensity Chart]
    end

    %% External APIs & Services
    Search -->|Geocoding Request| Nominatim[🌐 OpenStreetMap Nominatim API]
    Nominatim -->|Lat/Lng Data| Map
    
    Search -->|Browser GPS| Geolocation[📍 HTML5 Geolocation API]
    Geolocation -->|User Coordinates| Map

    %% Data Management
    subgraph Data Layer [Local Mock Data Engine]
        PhenologyData[(🌱 Phenology & NDVI Data)]
        PollinatorData[(🐝 Pollinator Activity)]
        GrowthModels[(📈 Plant Growth Cycles)]
    end

    Controls -->|Month Index (0-11)| PhenologyData
    Controls -->|Toggle States| PollinatorData
    
    PhenologyData -->|Status & Colors| Map
    PhenologyData -->|Intensity Forecast| Charts
    GrowthModels -->|Stage Details| UI
```

🛠️ Tech Stack
    Frontend Framework: HTML5, CSS3, Vanilla JavaScript

    Styling: Tailwind CSS (via CDN)

    Map Rendering: Leaflet.js with CARTO Dark Matter basemap

    Data Visualization: Chart.js

    Geocoding: OpenStreetMap (Nominatim API)

    Icons: Lucide Icons

🚀 Running Locally
    Since this is a client-side application, running it locally is incredibly simple.

    1. Clone the repository:

        Bash
        ```
            git clone [https://github.com/yourusername/bloomwatch.git](https://github.com/yourusername/bloomwatch.git)
            cd bloomwatch
        ```
    2. Open the application:

            Simply open the index.html file in your preferred web browser. Alternatively, if you use VS Code, you can use the Live Server extension for a better development experience.

        Bash
        ```
            # If you have Python installed, you can spin up a quick server:
            python -m http.server 8000
            # Then visit http://localhost:8000
        ```
    📱 Application Flow
    Code snippet
    ```
    sequenceDiagram
        participant User
        participant Dashboard
        participant MapEngine
        participant GeocodingAPI

        User->>Dashboard: Adjusts Time Slider (e.g., to 'April')
        Dashboard->>MapEngine: Re-render markers with 'April' NDVI data
        MapEngine-->>Dashboard: Update visual Bloom Status
        
        User->>Dashboard: Clicks "Central Valley, California"
        Dashboard->>Dashboard: Update Chart.js with predictive data
        Dashboard->>Dashboard: Show detailed plant info card
        
        User->>Dashboard: Clicks "View Growth Cycle"
        Dashboard->>Dashboard: Open interactive modal for specific species
        
        User->>Dashboard: Searches "Tokyo, Japan"
        Dashboard->>GeocodingAPI: Fetch coordinates for "Tokyo"
        GeocodingAPI-->>Dashboard: Return Lat: 35.68, Lng: 139.69
        Dashboard->>MapEngine: Fly map to new 
    ```

👥 Team
    Built with ❤️ by The Spartans for the NASA Space Apps Challenge 2025.

    Focus Area: Biological Diversity & Agricultural Predictive Systems