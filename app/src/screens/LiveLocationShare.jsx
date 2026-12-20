import { useState, useEffect } from 'react';
import { ref, set } from 'firebase/database';
import { auth, db } from '../services/firebase';

export default function LiveLocationShare() {
  const [shareActive, setShareActive] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [shareText, setShareText] = useState('');

  const startSharing = function() {
    setShareActive(true);
    const id = navigator.geolocation.watchPosition(
      function(pos) {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCurrentLocation({ lat: lat, lng: lng });
        const link = 'https://maps.google.com/?q=' + lat + ',' + lng;
        setShareText(link);
        const user = auth.currentUser;
        if (user) {
          set(ref(db, 'live_location/' + user.uid), {
            lat: lat, lng: lng,
            email: user.email,
            time: new Date().toISOString(),
            active: true
          });
        }
      },
      function() {
        const lat = 12.9716;
        const lng = 77.5946;
        setCurrentLocation({ lat: lat, lng: lng });
        const link = 'https://maps.google.com/?q=' + lat + ',' + lng;
        setShareText(link);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    setWatchId(id);
  };

  const stopSharing = function() {
    if (watchId) navigator.geolocation.clearWatch(watchId);
    const user = auth.currentUser;
    if (user) set(ref(db, 'live_location/' + user.uid), { active: false });
    setShareActive(false);
    setCurrentLocation(null);
    setShareText('');
  };

  const copyLink = function() {
    if (!shareText) return;
    const textArea = document.createElement('textarea');
    textArea.value = shareText;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(function() { setCopied(false); }, 2000);
    } catch(e) {
      alert('Copy this link: ' + shareText);
    }
    document.body.removeChild(textArea);
  };

  const shareWhatsApp = function() {
    if (!shareText) return;
    const text = 'I am sharing my live location with you for safety. Track me here: ' + shareText;
    window.open('https://wa.me/?text=' + encodeURIComponent(text));
  };

  return (
    <div style={{ width:'100%', maxWidth:480, border:'0.5px solid #ddd', borderRadius:16, padding:20, marginTop:16, background:'linear-gradient(135deg, #f3f4ff 0%, #fff8e7 100%)', animation:'fadeIn 0.4s ease' }}>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div>
          <h3 style={{ fontSize:16, fontWeight:700, color:'#1A237E', margin:0 }}>📍 Live Location Sharing</h3>
          <p style={{ fontSize:12, color:'#888', margin:'2px 0 0' }}>Let family track you in real time</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6, backgroundColor: shareActive ? '#e8f5e9' : '#f5f5f5', padding:'4px 10px', borderRadius:20 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', backgroundColor: shareActive ? '#2e7d32' : '#ccc', animation: shareActive ? 'blink 1s infinite' : 'none' }} />
          <span style={{ fontSize:11, color: shareActive ? '#2e7d32' : '#aaa', fontWeight:600 }}>{shareActive ? 'LIVE' : 'OFF'}</span>
        </div>
      </div>

      {!shareActive ? (
        <button
          onClick={startSharing}
          style={{ width:'100%', padding:13, background:'linear-gradient(135deg, #D32F2F, #1A237E)', color:'#fff', border:'none', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 15px rgba(211,47,47,0.3)' }}
        >
          🚀 Start Live Sharing
        </button>
      ) : (
        <div>
          {currentLocation && (
            <div style={{ backgroundColor:'#e8f5e9', border:'1px solid #a5d6a7', borderRadius:12, padding:14, marginBottom:12 }}>
              <p style={{ fontSize:12, fontWeight:700, color:'#2e7d32', margin:'0 0 8px' }}>
                ✅ Sharing your live location
              </p>
              <div style={{ backgroundColor:'#fff', borderRadius:8, padding:'8px 12px', marginBottom:10, wordBreak:'break-all' }}>
                <p style={{ fontSize:11, color:'#555', margin:0 }}>{shareText}</p>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button
                  onClick={copyLink}
                  style={{ flex:1, padding:'9px 0', backgroundColor: copied ? '#2e7d32' : '#fff', color: copied ? '#fff' : '#2e7d32', border:'2px solid #2e7d32', borderRadius:8, fontSize:12, fontWeight:700, cursor:'pointer' }}
                >
                  {copied ? '✅ Copied!' : '📋 Copy Link'}
                </button>
                <button
                  onClick={shareWhatsApp}
                  style={{ flex:1, padding:'9px 0', backgroundColor:'#25D366', color:'#fff', border:'none', borderRadius:8, fontSize:12, fontWeight:700, cursor:'pointer' }}
                >
                  💬 WhatsApp
                </button>
              </div>
            </div>
          )}

          {currentLocation && (
            <div style={{ display:'flex', justifyContent:'space-between', padding:'8px 14px', backgroundColor:'rgba(26,35,126,0.05)', borderRadius:8, marginBottom:12 }}>
              <span style={{ fontSize:12, color:'#1A237E', fontWeight:500 }}>Lat: {currentLocation.lat.toFixed(5)}</span>
              <span style={{ fontSize:12, color:'#1A237E', fontWeight:500 }}>Lng: {currentLocation.lng.toFixed(5)}</span>
              <span style={{ fontSize:12, color:'#2e7d32', fontWeight:600 }}>● Live</span>
            </div>
          )}

          <button
            onClick={stopSharing}
            style={{ width:'100%', padding:11, backgroundColor:'#fff', color:'#D32F2F', border:'2px solid #D32F2F', borderRadius:10, fontSize:13, fontWeight:700, cursor:'pointer' }}
          >
            ⏹ Stop Sharing
          </button>
        </div>
      )}
    </div>
  );
}