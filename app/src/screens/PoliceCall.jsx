import { useState, useEffect } from 'react';

export default function PoliceCall({ userLocation }) {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentLat, setCurrentLat] = useState(null);
  const [currentLng, setCurrentLng] = useState(null);
  const [smsSending, setSmsSending] = useState(false);
  const [smsStatus, setSmsStatus] = useState('');

  useEffect(function() {
    if (userLocation) {
      setCurrentLat(userLocation.lat);
      setCurrentLng(userLocation.lng);
      fetchPoliceStations(userLocation.lat, userLocation.lng);
    } else {
      navigator.geolocation.getCurrentPosition(
        function(pos) {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCurrentLat(lat);
          setCurrentLng(lng);
          fetchPoliceStations(lat, lng);
        },
        function() {
          setCurrentLat(12.9716);
          setCurrentLng(77.5946);
          fetchPoliceStations(12.9716, 77.5946);
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    }
  }, [userLocation]);

  const getDistance = function(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  const fetchPoliceStations = function(lat, lng) {
    setLoading(true);
    setError('');
    const query = '[out:json][timeout:25];(node["amenity"="police"](around:10000,' + lat + ',' + lng + ');way["amenity"="police"](around:10000,' + lat + ',' + lng + '););out body;>;out skel qt;';
    const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

    fetch(url)
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data.elements && data.elements.length > 0) {
          const places = data.elements
            .filter(function(e) { return e.lat && e.lon; })
            .slice(0, 6)
            .map(function(e) {
              const dist = getDistance(lat, lng, e.lat, e.lon);
              return {
                name: e.tags && e.tags.name ? e.tags.name : 'Police Station',
                lat: e.lat,
                lon: e.lon,
                dist: dist.toFixed(1)
              };
            })
            .sort(function(a, b) { return parseFloat(a.dist) - parseFloat(b.dist); });
          setStations(places);
        } else {
          setError('No stations found nearby. Use emergency numbers below.');
        }
        setLoading(false);
      })
      .catch(function() {
        setError('Could not fetch nearby stations. Use emergency numbers below.');
        setLoading(false);
      });
  };

  const sendPoliceSMS = function(stationName) {
    setSmsSending(true);
    setSmsStatus('');
    const lat = currentLat || 12.9716;
    const lng = currentLng || 77.5946;

    fetch('http://localhost:8000/send-police-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lat: lat,
        lng: lng,
        station: stationName,
        time: new Date().toLocaleString()
      })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      setSmsSending(false);
      if (data.status === 'SMS sent') {
        setSmsStatus('SMS sent to police alert number!');
      } else {
        setSmsStatus('SMS failed: ' + data.error);
      }
    })
    .catch(function() {
      setSmsSending(false);
      setSmsStatus('Failed to send. Check backend is running.');
    });
  };

  const openMaps = function(lat, lon, name) {
    window.open('https://www.google.com/maps/search/' + encodeURIComponent(name) + '/@' + lat + ',' + lon + ',15z');
  };

  const emergencyNumbers = [
    { name: 'Police', number: '100', color: '#185FA5', icon: '👮' },
    { name: 'Women Helpline', number: '1091', color: '#E24B4A', icon: '🛡️' },
    { name: 'Ambulance', number: '108', color: '#3B6D11', icon: '🚑' },
    { name: 'Fire', number: '101', color: '#BA7517', icon: '🔥' },
  ];

  return (
    <div style={{ width:'100%', maxWidth:480, border:'0.5px solid #ddd', borderRadius:16, padding:20, marginTop:16, backgroundColor:'#fff' }}>

      <h3 style={{ fontSize:16, fontWeight:600, color:'#333', marginBottom:4 }}>👮 Emergency Help</h3>
      <p style={{ fontSize:12, color:'#888', marginBottom:16 }}>
        {currentLat ? 'Showing results near your live location' : 'Getting your location...'}
      </p>

      {/* Emergency number cards */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:20 }}>
        {emergencyNumbers.map(function(e, i) {
          return (
            <div
              key={i}
              onClick={function() { window.open('tel:' + e.number); }}
              style={{ padding:'14px 10px', backgroundColor: e.color + '15', border:'1px solid ' + e.color + '50', borderRadius:12, display:'flex', flexDirection:'column', alignItems:'center', gap:6, cursor:'pointer' }}
            >
              <span style={{ fontSize:24 }}>{e.icon}</span>
              <span style={{ fontSize:13, fontWeight:600, color: e.color }}>{e.name}</span>
              <span style={{ fontSize:20, fontWeight:'bold', color: e.color }}>{e.number}</span>
              <span style={{ fontSize:10, color: e.color, opacity:0.7 }}>Tap to call</span>
            </div>
          );
        })}
      </div>

      {/* Police SMS Alert button */}
      <div style={{ backgroundColor:'#fff0f0', border:'1px solid #fca5a5', borderRadius:12, padding:14, marginBottom:20 }}>
        <p style={{ fontSize:13, fontWeight:600, color:'#E24B4A', margin:'0 0 4px' }}>
          Send Police Emergency SMS
        </p>
        <p style={{ fontSize:12, color:'#888', margin:'0 0 12px', lineHeight:1.5 }}>
          Sends your live location to emergency alert number with message: "A woman is in danger, help immediately!"
        </p>
        <button
          onClick={function() { sendPoliceSMS('Nearest Police Station'); }}
          disabled={smsSending}
          style={{ width:'100%', padding:'10px 0', backgroundColor: smsSending ? '#aaa' : '#E24B4A', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor: smsSending ? 'not-allowed' : 'pointer' }}
        >
          {smsSending ? 'Sending SMS...' : 'Send Emergency SMS to Police'}
        </button>
        {smsStatus !== '' && (
          <p style={{ fontSize:12, margin:'8px 0 0', color: smsStatus.includes('sent') ? '#3B6D11' : '#E24B4A', fontWeight:500, textAlign:'center' }}>
            {smsStatus}
          </p>
        )}
      </div>

      {/* Nearby stations */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
        <h4 style={{ fontSize:14, fontWeight:600, color:'#333', margin:0 }}>Nearby Police Stations</h4>
        <span style={{ fontSize:11, color:'#888' }}>Within 10km</span>
      </div>

      {loading && (
        <div style={{ textAlign:'center', padding:'20px 0' }}>
          <p style={{ fontSize:13, color:'#888', margin:0 }}>Finding nearby police stations...</p>
        </div>
      )}

      {error && (
        <div style={{ backgroundColor:'#fff0f0', borderRadius:8, padding:10, marginBottom:10 }}>
          <p style={{ fontSize:12, color:'#E24B4A', margin:0 }}>{error}</p>
        </div>
      )}

      {!loading && stations.length === 0 && !error && (
        <p style={{ fontSize:13, color:'#888', textAlign:'center', padding:'10px 0' }}>
          No stations found in 10km radius.
        </p>
      )}

      {stations.map(function(s, i) {
        return (
          <div
            key={i}
            style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', border:'0.5px solid ' + (i === 0 ? '#c6f6d5' : '#eee'), borderRadius:10, marginBottom:8, backgroundColor: i === 0 ? '#f0fff4' : '#fff' }}
          >
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4, flexWrap:'wrap' }}>
                {i === 0 && (
                  <span style={{ fontSize:10, backgroundColor:'#3B6D11', color:'#fff', padding:'2px 6px', borderRadius:4, fontWeight:600 }}>
                    NEAREST
                  </span>
                )}
                <p style={{ fontSize:13, fontWeight:500, color:'#333', margin:0 }}>{s.name}</p>
              </div>
              <p style={{ fontSize:11, color:'#888', margin:0 }}>{s.dist} km away</p>
            </div>
            <div style={{ display:'flex', gap:8, marginLeft:10 }}>
              <button
                onClick={function() { sendPoliceSMS(s.name); }}
                disabled={smsSending}
                style={{ padding:'6px 10px', backgroundColor:'#E24B4A', color:'#fff', border:'none', borderRadius:6, fontSize:11, cursor:'pointer', fontWeight:500 }}
              >
                SMS
              </button>
              <button
                onClick={function() { openMaps(s.lat, s.lon, s.name); }}
                style={{ padding:'6px 10px', backgroundColor:'#185FA5', color:'#fff', border:'none', borderRadius:6, fontSize:11, cursor:'pointer', fontWeight:500 }}
              >
                Go
              </button>
            </div>
          </div>
        );
      })}

      <div style={{ marginTop:12, padding:10, backgroundColor:'#E6F1FB', borderRadius:8 }}>
        <p style={{ fontSize:11, color:'#185FA5', margin:0, textAlign:'center', lineHeight:1.5 }}>
          SMS sends your live location to emergency alert number instantly
        </p>
      </div>
    </div>
  );
}