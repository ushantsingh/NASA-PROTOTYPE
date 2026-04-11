document.addEventListener('DOMContentLoaded', () => {
    // --- 1. INITIALIZATION ---
    const map = L.map('map').setView([20, 0], 2.5);
    let bloomChart;
    let selectedLocation = null;
    let bloomLayer, droneLayer, pollinatorLayer, plantLayer;
    let userLocationMarker = null;

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Add a dark tile layer from CartoDB
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);
    
    // Render Lucide icons
    lucide.createIcons();

    // --- 2. MOCK DATA & HELPERS ---
    const bloomData = [
        {
            id: 1, lat: 36.7783, lng: -119.4179, name: "Central Valley, California", details: "Key agricultural hub for almond pollination.", species: "Almond",
            monthlyStatus: ["Dormant", "Dormant", "Peak Bloom", "Fading", "Vegetative", "Vegetative", "Vegetative", "Vegetative", "Vegetative", "Dormant", "Dormant", "Dormant"],
            monthlyNDVI: [0.2, 0.25, 0.82, 0.6, 0.7, 0.75, 0.72, 0.68, 0.6, 0.4, 0.3, 0.22],
            monthlyPollinators: ["None", "Low", "High", "Medium", "Low", "Low", "Low", "Low", "Low", "None", "None", "None"],
            chartData: [65, 70, 78, 85, 92, 88, 80]
        },
        {
            id: 2, lat: 43.8345, lng: 5.9146, name: "Provence, France", details: "Famous for its expansive lavender fields.", species: "Lavender",
            monthlyStatus: ["Dormant", "Dormant", "Vegetative", "Vegetative", "Early Bloom", "Peak Bloom", "Peak Bloom", "Fading", "Dormant", "Dormant", "Dormant", "Dormant"],
            monthlyNDVI: [0.3, 0.3, 0.4, 0.5, 0.65, 0.8, 0.78, 0.6, 0.4, 0.35, 0.32, 0.3],
            monthlyPollinators: ["None", "None", "Low", "Low", "Medium", "High", "High", "Medium", "Low", "None", "None", "None"],
            chartData: [20, 35, 50, 65, 60, 55, 45]
        },
        {
            id: 3, lat: 35.6895, lng: 139.6917, name: "Tokyo, Japan", details: "Iconic for its stunning cherry blossoms.", species: "Cherry Blossom",
            monthlyStatus: ["Dormant", "Dormant", "Early Bloom", "Peak Bloom", "Fading", "Vegetative", "Vegetative", "Vegetative", "Vegetative", "Fading", "Dormant", "Dormant"],
            monthlyNDVI: [0.2, 0.22, 0.58, 0.75, 0.5, 0.6, 0.62, 0.6, 0.55, 0.4, 0.3, 0.25],
            monthlyPollinators: ["None", "Low", "Medium", "High", "Medium", "Low", "Low", "Low", "Low", "Low", "None", "None"],
            chartData: [80, 88, 95, 70, 60, 50, 40]
        },
        {
            id: 4, lat: -30.5595, lng: 22.9259, name: "Namaqualand, South Africa", details: "Arid region transforming with wildflower carpets.", species: "Daisies",
            monthlyStatus: ["Dormant", "Dormant", "Dormant", "Dormant", "Vegetative", "Early Bloom", "Peak Bloom", "Peak Bloom", "Fading", "Dormant", "Dormant", "Dormant"],
            monthlyNDVI: [0.1, 0.1, 0.1, 0.15, 0.3, 0.5, 0.79, 0.82, 0.6, 0.3, 0.15, 0.1],
            monthlyPollinators: ["None", "None", "None", "None", "Low", "Medium", "High", "High", "Medium", "Low", "None", "None"],
            chartData: [50, 60, 75, 88, 90, 85, 78]
        },
        {
            id: 5, lat: 52.2297, lng: 21.0122, name: "Białowieża Forest, Poland", details: "Ancient woodland with diverse undergrowth blooms.", species: "Wild Garlic",
            monthlyStatus: ["Dormant", "Dormant", "Early Bloom", "Peak Bloom", "Fading", "Vegetative", "Vegetative", "Vegetative", "Vegetative", "Dormant", "Dormant", "Dormant"],
            monthlyNDVI: [0.2, 0.2, 0.45, 0.65, 0.5, 0.4, 0.4, 0.38, 0.35, 0.3, 0.25, 0.2],
            monthlyPollinators: ["None", "Low", "Medium", "High", "Low", "Low", "Low", "Low", "Low", "None", "None", "None"],
            chartData: [10, 15, 22, 30, 28, 25, 20]
        }
    ];
    
    const statusConfig = {
        "Dormant": { color: "gray-500", borderColor: "gray-500" },
        "Pre-Bloom": { color: "blue-400", borderColor: "blue-400" },
        "Early Bloom": { color: "yellow-400", borderColor: "yellow-400" },
        "Peak Bloom": { color: "green-400", borderColor: "green-400" },
        "Fading": { color: "red-400", borderColor: "red-400" },
        "Vegetative": { color: "teal-400", borderColor: "teal-400" },
        "default": { color: "gray-500", borderColor: "gray-500" },
    };
    
    const pollinatorConfig = {
        "None": { color: "gray-500", icon: 'minus' },
        "Low": { color: "red-400", icon: 'trending-down' },
        "Medium": { color: "yellow-400", icon: 'trending-up' },
        "High": { color: "amber-400", icon: 'bug' }
    };
    
    const growthCycles = {
        "Almond": [
            { stage: "Dormancy", desc: "Tree rests during winter, conserving energy for the next season.", icon: "moon" },
            { stage: "Bud Swell", desc: "Flower buds begin to swell in late winter, preparing for bloom.", icon: "shell" },
            { stage: "Bloom", desc: "Flowers open, requiring cross-pollination by bees to set fruit.", icon: "flower-2" },
            { stage: "Fruit Set", desc: "Pollinated flowers develop into small green almonds.", icon: "apple" },
            { stage: "Growth", desc: "The nut matures inside the hull throughout spring and summer.", icon: "sun" },
            { stage: "Harvest", desc: "Mechanical shakers harvest the nuts which are then dried.", icon: "tractor" },
        ],
        "Default": [
             { stage: "Seed", desc: "The plant life cycle starts with a seed.", icon: "circle-dot" },
             { stage: "Germination", desc: "The seed sprouts, developing roots and a shoot.", icon: "sprout" },
             { stage: "Vegetative", desc: "The plant grows leaves and stems, focusing on photosynthesis.", icon: "leaf" },
             { stage: "Budding", desc: "Flower buds form as the plant prepares to reproduce.", icon: "shell" },
             { stage: "Flowering", desc: "The buds open into flowers to attract pollinators.", icon: "flower-2" },
             { stage: "Pollination", desc: "Pollen is transferred, leading to fertilization and seed production.", icon: "bug" }
        ]
    };

    // --- 3. UI FUNCTIONS ---
    
    function createChart() {
        const ctx = document.getElementById('bloomChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(45, 212, 191, 0.5)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
        
        bloomChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['-3 wks', '-2 wks', '-1 wk', 'Current', '+1 wk', '+2 wks', '+3 wks'],
                datasets: [{
                    label: 'Bloom Intensity (%)',
                    data: [], // Initial empty data
                    backgroundColor: gradient,
                    borderColor: '#10b981', // emerald-500
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                         grid: { color: 'rgba(255, 255, 255, 0.1)' },
                         ticks: { color: '#9ca3af' }
                    },
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#9ca3af' }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
    
    function updateDashboard(data, monthIndex) {
        selectedLocation = data;
        const status = data.monthlyStatus[monthIndex];
        const ndvi = data.monthlyNDVI[monthIndex];
        const pollinators = data.monthlyPollinators[monthIndex];
        const statusInfo = statusConfig[status] || statusConfig["default"];
        const pollinatorInfo = pollinatorConfig[pollinators] || {};

        document.getElementById('location-name').textContent = data.name;
        document.getElementById('location-details').textContent = data.details;
        
        const detailsGrid = document.getElementById('details-grid');
        detailsGrid.innerHTML = `
            <div class="bg-gray-800 p-2 rounded-md">
                <p class="text-xs text-gray-400">Bloom Status</p>
                <p class="font-semibold text-${statusInfo.color}">${status}</p>
            </div>
            <div class="bg-gray-800 p-2 rounded-md">
                <p class="text-xs text-gray-400">NDVI Index</p>
                <p class="font-semibold">${ndvi.toFixed(2)}</p>
            </div>
            <div class="bg-gray-800 p-2 rounded-md">
                <p class="text-xs text-gray-400">Dominant Species</p>
                <p class="font-semibold">${data.species}</p>
            </div>
            <div class="bg-gray-800 p-2 rounded-md">
                <p class="text-xs text-gray-400">Pollinator Activity</p>
                <p class="font-semibold text-${pollinatorInfo.color}">${pollinators}</p>
            </div>
        `;
        detailsGrid.classList.remove('hidden');
        document.getElementById('growth-button-container').classList.remove('hidden');

        if (bloomChart) {
            bloomChart.data.datasets[0].data = data.chartData;
            bloomChart.update();
        }
    }

    // --- 4. MAP & LAYERS ---

    function drawMapLayers() {
        if (bloomLayer) map.removeLayer(bloomLayer);
        if (droneLayer) map.removeLayer(droneLayer);
        if (pollinatorLayer) map.removeLayer(pollinatorLayer);

        bloomLayer = L.layerGroup();
        droneLayer = L.layerGroup();
        pollinatorLayer = L.layerGroup();

        const monthIndex = parseInt(document.getElementById('date-slider').value);

        bloomData.forEach(location => {
            const status = location.monthlyStatus[monthIndex];
            const statusInfo = statusConfig[status] || statusConfig["default"];
            const pollinatorStatus = location.monthlyPollinators[monthIndex];
            const pollinatorInfo = pollinatorConfig[pollinatorStatus] || {};

            // Bloom Markers
            const bloomIcon = L.divIcon({
                className: 'custom-div-icon',
                html: `<div class="p-1.5 bg-gray-800 rounded-full border-2 border-${statusInfo.borderColor} shadow-lg"></div>`,
                iconSize: [10, 10], iconAnchor: [5, 5]
            });
            const bloomMarker = L.marker([location.lat, location.lng], { icon: bloomIcon })
                .on('click', () => {
                    updateDashboard(location, monthIndex);
                    map.flyTo([location.lat, location.lng], 6);
                });
            bloomLayer.addLayer(bloomMarker);

            // Drone Coverage
            const droneCircle = L.circle([location.lat, location.lng], {
                radius: 20000, color: '#0ea5e9', weight: 1, fillOpacity: 0.1
            });
            droneLayer.addLayer(droneCircle);

            // Pollinator Markers
            if (pollinatorStatus !== "None") {
                const pollinatorIconHtml = `<div class="flex items-center justify-center rounded-full bg-gray-800 bg-opacity-70 p-0.5"><i data-lucide="${pollinatorInfo.icon}" class="w-4 h-4 text-${pollinatorInfo.color}"></i></div>`;
                const pollinatorIcon = L.divIcon({
                    className: 'custom-pollinator-icon',
                    html: pollinatorIconHtml, iconSize: [20, 20], iconAnchor: [10, 10]
                });
                const pollinatorMarker = L.marker([location.lat + 0.1, location.lng + 0.1], { icon: pollinatorIcon });
                pollinatorLayer.addLayer(pollinatorMarker);
            }
        });

        if (document.getElementById('toggle-bloom').checked) map.addLayer(bloomLayer);
        if (document.getElementById('toggle-drone').checked) map.addLayer(droneLayer);
        if (document.getElementById('toggle-pollinator').checked) map.addLayer(pollinatorLayer);
        
        lucide.createIcons();
    }

    function setupZoomBasedLayers() {
        plantLayer = L.layerGroup();
        map.on('zoomend moveend', updatePlantLayer);
    }

    function updatePlantLayer() {
        const zoomLevel = map.getZoom();
        if (zoomLevel > 14) {
            if (!map.hasLayer(plantLayer)) map.addLayer(plantLayer);
            populatePlantLayer(zoomLevel);
        } else {
            if (map.hasLayer(plantLayer)) {
                plantLayer.clearLayers();
                map.removeLayer(plantLayer);
            }
        }
    }

    function populatePlantLayer(zoomLevel) {
        plantLayer.clearLayers();
        const bounds = map.getBounds();
        const southWest = bounds.getSouthWest();
        const northEast = bounds.getNorthEast();
        
        const treeIcon = L.divIcon({
            className: 'custom-tree-icon',
            html: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#22c55e" stroke="#166534" stroke-width="1"><path d="M12 22v-8"/><path d="m20 12-4.5-4.5M12 14l4.5 4.5M4 12l4.5-4.5M12 14 7.5 18.5"/><circle cx="12" cy="7" r="3"/></svg>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        // Simulate plant density based on zoom
        const plantCount = Math.min(200, (zoomLevel - 14) * 50);

        for (let i = 0; i < plantCount; i++) {
            const lat = southWest.lat + Math.random() * (northEast.lat - southWest.lat);
            const lng = southWest.lng + Math.random() * (northEast.lng - southWest.lng);
            L.marker([lat, lng], { icon: treeIcon }).addTo(plantLayer);
        }
    }
    
    // --- 5. MODAL & LOCATION LOGIC ---
    function showGrowthModal() {
        if (!selectedLocation) return;
        const cycle = growthCycles[selectedLocation.species] || growthCycles["Default"];
        
        const modalTitle = document.getElementById('modal-title');
        modalTitle.textContent = `${selectedLocation.species} Growth Cycle`;

        const modalContent = document.getElementById('modal-content');
        modalContent.innerHTML = `
            <div class="flex items-center justify-between">
                ${cycle.map((s, index) => `
                    <div class="flex flex-col items-center text-center w-32">
                       <div class="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center border-2 border-emerald-500">
                            <i data-lucide="${s.icon}" class="w-8 h-8"></i>
                       </div>
                       <h4 class="font-bold mt-2 text-sm">${s.stage}</h4>
                       <p class="text-xs text-gray-400 mt-1">${s.desc}</p>
                    </div>
                    ${index < cycle.length - 1 ? '<div class="stage-connector"></div>' : ''}
                `).join('')}
            </div>
        `;
        
        document.getElementById('growth-modal').classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('growth-modal').classList.add('opacity-100');
            document.querySelector('.modal-content').classList.add('scale-100');
        }, 10);
        
        lucide.createIcons();
    }

    function closeGrowthModal() {
         document.getElementById('growth-modal').classList.remove('opacity-100');
         document.querySelector('.modal-content').classList.remove('scale-100');
         setTimeout(() => {
            document.getElementById('growth-modal').classList.add('hidden');
         }, 300);
    }
    
    function locateUser() {
        navigator.geolocation.getCurrentPosition(position => {
            const { latitude, longitude } = position.coords;
            const userLatLng = [latitude, longitude];
            map.flyTo(userLatLng, 10);
            
            if (userLocationMarker) {
                map.removeLayer(userLocationMarker);
            }

            const userIcon = L.divIcon({
                className: 'custom-user-icon',
                html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
                iconSize: [16, 16],
            });
            
            userLocationMarker = L.marker(userLatLng, { icon: userIcon }).addTo(map)
                .bindPopup("<b>You are here</b>").openPopup();
                
        }, () => {
            console.log("Geolocation permission denied or failed.");
            document.getElementById('location-details').textContent = 'Geolocation failed. Please enable location services or use the search bar.';
        });
    }

    // --- 6. EVENT LISTENERS ---
    document.getElementById('date-slider').addEventListener('input', (e) => {
        const monthIndex = parseInt(e.target.value);
        document.getElementById('slider-label').textContent = `Simulating data for: ${months[monthIndex]} 2025`;
        drawMapLayers();
        if (selectedLocation) {
            updateDashboard(selectedLocation, monthIndex);
        }
    });

    ['toggle-bloom', 'toggle-drone', 'toggle-pollinator'].forEach(id => {
        document.getElementById(id).addEventListener('change', drawMapLayers);
    });
    
    document.getElementById('location-search').addEventListener('keyup', async (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value;
            if (!query) return;

            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
                const data = await response.json();

                if (data && data.length > 0) {
                    const { lat, lon, display_name } = data[0];
                    map.flyTo([parseFloat(lat), parseFloat(lon)], 12);
                    document.getElementById('location-name').textContent = display_name.split(',')[0];
                    document.getElementById('location-details').textContent = `Showing results for "${query}"`;
                    document.getElementById('details-grid').classList.add('hidden');
                    document.getElementById('growth-button-container').classList.add('hidden');
                } else {
                    e.target.style.borderColor = 'red';
                    document.getElementById('location-details').textContent = `No results found for "${query}".`;
                    setTimeout(() => e.target.style.borderColor = '', 2000);
                }
            } catch (error) {
                console.error("Geocoding API failed:", error);
                e.target.style.borderColor = 'red';
                document.getElementById('location-details').textContent = 'An error occurred while searching. Please try again.';
                setTimeout(() => e.target.style.borderColor = '', 2000);
            }
        }
    });

    // Wire up buttons
    document.getElementById('locate-me-btn').addEventListener('click', locateUser);
    document.getElementById('view-growth-btn').addEventListener('click', showGrowthModal);
    document.getElementById('close-modal-btn').addEventListener('click', closeGrowthModal);

    // Initial render
    drawMapLayers();
    setupZoomBasedLayers();
    createChart();
});