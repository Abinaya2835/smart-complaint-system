// Map Functionality
let map;
let marker;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize map functionality
    initMap();
});

// Initialize map
function initMap() {
    const mapContainer = document.getElementById('map-container');
    const latitudeInput = document.getElementById('latitude');
    const longitudeInput = document.getElementById('longitude');
    const locationTextInput = document.getElementById('location-text');

    // Create map (default to a major city)
    map = L.map('map-container').setView([40.7128, -74.0060], 13);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add click event to map
    map.on('click', function(e) {
        const { lat, lng } = e.latlng;
        
        // Update inputs
        latitudeInput.value = lat;
        longitudeInput.value = lng;
        
        // Remove existing marker
        if (marker) {
            map.removeLayer(marker);
        }
        
        // Add new marker
        marker = L.marker([lat, lng]).addTo(map)
            .bindPopup('Issue location')
            .openPopup();
        
        // Get address from coordinates
        getAddressFromCoords(lat, lng);
    });

    // Try to get user's current location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                map.setView([lat, lng], 15);
                
                // Add marker at current location
                marker = L.marker([lat, lng]).addTo(map)
                    .bindPopup('Your current location')
                    .openPopup();
                
                // Update inputs
                latitudeInput.value = lat;
                longitudeInput.value = lng;
                getAddressFromCoords(lat, lng);
            },
            function(error) {
                console.log('Geolocation error:', error);
                showNotification('Could not get your location. Please click on the map to select location.', 'warning');
            }
        );
    }
}

// Get address from coordinates using Nominatim (OpenStreetMap)
async function getAddressFromCoords(lat, lng) {
    const locationTextInput = document.getElementById('location-text');
    
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        
        if (data.display_name) {
            locationTextInput.value = data.display_name;
        } else {
            locationTextInput.value = `Near coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        }
    } catch (error) {
        console.error('Geocoding error:', error);
        locationTextInput.value = `Near coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
}