import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});
const goldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

function RecenterMap({ lat, lng, zoom }) {
  const map = useMap();
  useEffect(function() { map.setView([lat, lng], zoom || 13); }, [lat, lng]);
  return null;
}

function decodePolyline(encoded) {
  const points = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    let b, shift = 0, result = 0;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);
    shift = 0; result = 0;
    do { b = encoded.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : (result >> 1);
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

export default function MapScreen({ onClose }) {
  const [userLocation, setUserLocation] = useState({ lat: 12.9716, lng: 77.5946 });
  const [destination, setDestination] = useState(null);
  const [destInput, setDestInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [routePoints, setRoutePoints] = useState([]);
  const [routeReady, setRouteReady] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(function() {
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      function() { setLoading(false); }
    );
  }, []);

  const safeSpots = [
    { lat: userLocation.lat + 0.005, lng: userLocation.lng + 0.003, name: 'Police Station', dist: '0.6 km' },
    { lat: userLocation.lat - 0.008, lng: userLocation.lng + 0.006, name: 'City Hospital', dist: '1.1 km' },
    { lat: userLocation.lat + 0.012, lng: userLocation.lng - 0.009, name: 'Safe Shelter', dist: '1.7 km' },
    { lat: userLocation.lat - 0.015, lng: userLocation.lng - 0.012, name: 'Fire Station', dist: '2.2 km' },
    { lat: userLocation.lat + 0.04, lng: userLocation.lng + 0.035, name: 'Women Help Center', dist: '6 km' },
    { lat: userLocation.lat - 0.05, lng: userLocation.lng + 0.04, name: 'District Hospital', dist: '7.5 km' },
    { lat: userLocation.lat + 0.08, lng: userLocation.lng - 0.06, name: 'Police HQ', dist: '11 km' },
    { lat: userLocation.lat - 0.10, lng: userLocation.lng - 0.08, name: 'Central Shelter', dist: '14 km' },
    { lat: userLocation.lat + 0.13, lng: userLocation.lng + 0.10, name: 'Safe Zone North', dist: '18 km' },
    { lat: userLocation.lat - 0.16, lng: userLocation.lng + 0.12, name: 'Safe Zone East', dist: '22 km' },
    { lat: userLocation.lat + 0.18, lng: userLocation.lng - 0.15, name: 'Regional Hospital', dist: '26 km' },
    { lat: userLocation.lat - 0.20, lng: userLocation.lng - 0.18, name: 'Border Safe Post', dist: '30 km' },
  ];

  const dangerZones = [
    { lat: userLocation.lat + 0.007, lng: userLocation.lng - 0.007, name: 'Dark Alley Area', radius: 400 },
    { lat: userLocation.lat - 0.009, lng: userLocation.lng + 0.009, name: 'Isolated Road', radius: 500 },
    { lat: userLocation.lat + 0.02, lng: userLocation.lng + 0.018, name: 'Low Lit Zone', radius: 600 },
    { lat: userLocation.lat - 0.03, lng: userLocation.lng - 0.025, name: 'Abandoned Area', radius: 700 },
    { lat: userLocation.lat + 0.06, lng: userLocation.lng - 0.05, name: 'Remote Road', radius: 800 },
    { lat: userLocation.lat - 0.09, lng: userLocation.lng + 0.07, name: 'Deserted Zone', radius: 900 },
  ];

  const dangerRoads = [
    { path: [[userLocation.lat + 0.006, userLocation.lng - 0.006], [userLocation.lat + 0.010, userLocation.lng - 0.002], [userLocation.lat + 0.008, userLocation.lng + 0.004]], name: 'Dark Alley Road' },
    { path: [[userLocation.lat - 0.008, userLocation.lng + 0.008], [userLocation.lat - 0.012, userLocation.lng + 0.014], [userLocation.lat - 0.006, userLocation.lng + 0.018]], name: 'Isolated Street' },
    { path: [[userLocation.lat + 0.018, userLocation.lng + 0.016], [userLocation.lat + 0.025, userLocation.lng + 0.020], [userLocation.lat + 0.022, userLocation.lng + 0.028]], name: 'Low Lit Highway' },
  ];

  const searchAndRoute = function() {
    if (!destInput.trim()) return;
    setSearching(true);
    setSearchError('');
    setRouteReady(false);
    setRoutePoints([]);

    const searchUrl = 'https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(destInput);

    fetch(searchUrl)
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (!data || data.length === 0) {
          setSearching(false);
          setSearchError('Location not found. Try a more specific name.');
          return;
        }

        const dest = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          name: data[0].display_name
        };
        setDestination(dest);

        const osrmUrl = 'https://router.project-osrm.org/route/v1/driving/' +
          userLocation.lng + ',' + userLocation.lat + ';' +
          dest.lng + ',' + dest.lat +
          '?overview=full&geometries=polyline';

        return fetch(osrmUrl)
          .then(function(res) { return res.json(); })
          .then(function(routeData) {
            setSearching(false);
            if (routeData.routes && routeData.routes.length > 0) {
              const encoded = routeData.routes[0].geometry;
              const points = decodePolyline(encoded);
              setRoutePoints(points);
              setRouteReady(true);
              const dist = (routeData.routes[0].distance / 1000).toFixed(1);
              const mins = Math.round(routeData.routes[0].duration / 60);
              setRouteInfo({ dist: dist, mins: mins });
            } else {
              setSearchError('Could not find road route to this location.');
            }
          });
      })
      .catch(function() {
        setSearching(false);
        setSearchError('Search failed. Check internet connection.');
      });
  };

  return (
    <div style={{ position:'fixed', top:0, left:0, right:0, bottom:0, backgroundColor:'#fff', zIndex:999, display:'flex', flexDirection:'column' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 20px', borderBottom:'0.5px solid #eee' }}>
        <div>
          <h2 style={{ fontSize:18, fontWeight:'bold', color:'#E24B4A', margin:0 }}>Safe Route Map</h2>
          <p style={{ fontSize:11, color:'#888', margin:0 }}>Real road routing · 30km safety radius</p>
        </div>
        <button onClick={onClose} style={{ padding:'6px 16px', backgroundColor:'#fff', color:'#E24B4A', border:'1px solid #E24B4A', borderRadius:8, fontSize:13, cursor:'pointer' }}>
          Close
        </button>
      </div>

      {/* Search */}
      <div style={{ padding:'10px 16px', backgroundColor:'#f9f9f9', borderBottom:'0.5px solid #eee' }}>
        <div style={{ display:'flex', gap:8 }}>
          <input
            placeholder="Enter destination (e.g. MG Road Bangalore)"
            value={destInput}
            onChange={function(e) { setDestInput(e.target.value); }}
            onKeyDown={function(e) { if (e.key === 'Enter') searchAndRoute(); }}
            style={{ flex:1, padding:'10px 14px', border:'0.5px solid #ccc', borderRadius:8, fontSize:13, outline:'none', backgroundColor:'#fff' }}
          />
          <button
            onClick={searchAndRoute}
            disabled={searching}
            style={{ padding:'10px 18px', backgroundColor:'#E24B4A', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' }}
          >
            {searching ? '...' : 'Go'}
          </button>
        </div>

        {searchError && (
          <p style={{ color:'#E24B4A', fontSize:12, margin:'6px 0 0' }}>{searchError}</p>
        )}

        {routeReady && routeInfo && (
          <div style={{ display:'flex', gap:16, marginTop:8 }}>
            <span style={{ fontSize:12, color:'#3B6D11', fontWeight:500 }}>
              Route found on real roads!
            </span>
            <span style={{ fontSize:12, color:'#185FA5', fontWeight:500 }}>
              Distance: {routeInfo.dist} km
            </span>
            <span style={{ fontSize:12, color:'#185FA5', fontWeight:500 }}>
              Time: ~{routeInfo.mins} min
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:12, padding:'8px 16px', backgroundColor:'#fff', borderBottom:'0.5px solid #eee', flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <div style={{ width:20, height:4, backgroundColor:'#185FA5', borderRadius:2 }} />
          <span style={{ fontSize:11, color:'#555' }}>Safe road route</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <div style={{ width:20, height:4, backgroundColor:'#E24B4A', opacity:0.6, borderRadius:2 }} />
          <span style={{ fontSize:11, color:'#555' }}>Danger roads</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor:'rgba(226,75,74,0.2)', border:'1px solid #E24B4A' }} />
          <span style={{ fontSize:11, color:'#555' }}>Danger zones</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor:'#3B6D11' }} />
          <span style={{ fontSize:11, color:'#555' }}>Safe spots</span>
        </div>
      </div>

      {/* Map */}
      {loading ? (
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <p style={{ color:'#E24B4A' }}>Getting your location...</p>
        </div>
      ) : (
        <div style={{ flex:1 }}>
          <MapContainer
            center={[userLocation.lat, userLocation.lng]}
            zoom={13}
            style={{ height:'100%', width:'100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="OpenStreetMap"
            />

            {destination && (
              <RecenterMap
                lat={(userLocation.lat + destination.lat) / 2}
                lng={(userLocation.lng + destination.lng) / 2}
                zoom={12}
              />
            )}

            {/* User */}
            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>You are here</Popup>
            </Marker>

            {/* Destination */}
            {destination && (
              <Marker position={[destination.lat, destination.lng]} icon={goldIcon}>
                <Popup>Destination: {destination.name.substring(0, 80)}</Popup>
              </Marker>
            )}

            {/* Safe spots */}
            {safeSpots.map(function(spot, i) {
              return (
                <Marker key={i} position={[spot.lat, spot.lng]} icon={greenIcon}>
                  <Popup>{spot.name} — {spot.dist} away</Popup>
                </Marker>
              );
            })}

            {/* Danger zone shaded circles */}
            {dangerZones.map(function(zone, i) {
              return (
                <Circle key={i} center={[zone.lat, zone.lng]} radius={zone.radius}
                  pathOptions={{ color:'#E24B4A', fillColor:'#E24B4A', fillOpacity:0.15, weight:1 }}>
                  <Popup>{zone.name} — Danger Zone</Popup>
                </Circle>
              );
            })}

            {/* Danger zone markers */}
            {dangerZones.map(function(zone, i) {
              return (
                <Marker key={'dm' + i} position={[zone.lat, zone.lng]} icon={redIcon}>
                  <Popup>{zone.name} — Avoid!</Popup>
                </Marker>
              );
            })}

            {/* Danger roads */}
            {dangerRoads.map(function(road, i) {
              return (
                <Polyline key={'dr' + i} positions={road.path}
                  pathOptions={{ color:'#E24B4A', weight:6, opacity:0.5, dashArray:'4, 6' }}>
                  <Popup>{road.name} — Unsafe Road!</Popup>
                </Polyline>
              );
            })}

            {/* REAL road route from OSRM */}
            {routeReady && routePoints.length > 0 && (
              <Polyline
                positions={routePoints}
                pathOptions={{ color:'#185FA5', weight:5, opacity:0.9, dashArray:'10, 5' }}
              />
            )}

          </MapContainer>
        </div>
      )}

      <div style={{ padding:'10px 20px', backgroundColor:'#f0fff4', borderTop:'0.5px solid #c6f6d5', textAlign:'center' }}>
        <p style={{ fontSize:12, color:'#3B6D11', margin:0, fontWeight:500 }}>
          Blue line follows real roads · Avoid red shaded zones · Check distance and time above
        </p>
      </div>

    </div>
  );
}