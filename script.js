// script.js
// Basic interactive world map using Leaflet + OpenStreetMap tiles.
// Features:
// - Pan/Zoom
// - Click to add marker (shows lat/lng in popup)
// - Simple search (Nominatim) to find places and zoom
// - Clear markers button

// Initialize map
const map = L.map('map', {
    center: [20, 0],   // center of the world
    zoom: 2,
    fullscreenControl: true // requires leaflet.fullscreen plugin (optional)
  });
  
  // Add OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  
  // container for created markers
  const markers = L.layerGroup().addTo(map);
  
  // helper to add marker
  function addMarker(latlng, label) {
    const marker = L.marker(latlng).addTo(markers);
    const popupHtml = `<b>${label ?? 'Marker'}</b><br/>Lat: ${latlng.lat.toFixed(5)}<br/>Lng: ${latlng.lng.toFixed(5)}`;
    marker.bindPopup(popupHtml).openPopup();
    return marker;
  }
  
  // Add a few example markers (optional)
  addMarker(L.latLng(40.7128, -74.0060), 'New York');
  addMarker(L.latLng(51.5074, -0.1278), 'London');
  addMarker(L.latLng(35.6895, 139.6917), 'Tokyo');
  
  // click on map to add marker
  map.on('click', function(e) {
    addMarker(e.latlng, 'Dropped pin');
  });
  
  // Search UI
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const clearBtn = document.getElementById('clearMarkers');
  
  searchBtn.addEventListener('click', () => {
    const q = searchInput.value.trim();
    if (!q) return alert('Type a place name to search (e.g. "Cairo" or "Kathmandu")');
  
    // Use Nominatim (OpenStreetMap) geocoding API (public). Respect fair usage limits.
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`;
    fetch(url, { headers: { 'Accept-Language': 'en' } })
      .then(res => res.json())
      .then(results => {
        if (!results || results.length === 0) {
          alert('No results found');
          return;
        }
        // choose first result
        const r = results[0];
        const lat = parseFloat(r.lat), lon = parseFloat(r.lon);
        map.setView([lat, lon], 10);
        addMarker(L.latLng(lat, lon), r.display_name);
      })
      .catch(err => {
        console.error(err);
        alert('Search failed — check your internet connection or try again later.');
      });
  });
  
  // allow Enter key in search
  searchInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') searchBtn.click();
  });
  
  // clear markers (keeps tile overlays, just removes user markers + examples)
  clearBtn.addEventListener('click', () => {
    markers.clearLayers();
  });
  
  // show coordinates when user moves mouse over map (optional)
  map.on('mousemove', (e) => {
    // tiny optional UI: show coordinates in the document title (or you can display somewhere else)
    // Comment out the next line if you don't want the title changing.
    document.title = `World Map — ${e.latlng.lat.toFixed(3)}, ${e.latlng.lng.toFixed(3)}`;
  });
  
  // Note: to use the optional fullscreen control, you included the plugin CSS/JS in index.html.
  // The external tile service (OpenStreetMap) and geocoding (Nominatim) require internet access.
  