import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../services/firebase';

export default function SafetyDashboard() {
  const [stats, setStats] = useState({ totalSOS: 0, lastSOS: null, safeDays: 0, lastLat: null, lastLng: null });
  const [loading, setLoading] = useState(true);

  useEffect(function() {
    const user = auth.currentUser;
    if (!user) return;
    const sosRef = ref(db, 'sos/' + user.uid);
    onValue(sosRef, function(snapshot) {
      const data = snapshot.val();
      if (data) {
        const lastTime = new Date(data.time);
        const now = new Date();
        const diffDays = Math.floor((now - lastTime) / (1000 * 60 * 60 * 24));
        setStats({
          totalSOS: 1,
          lastSOS: data.time ? new Date(data.time).toLocaleString() : 'N/A',
          safeDays: diffDays,
          lastLat: data.lat,
          lastLng: data.lng
        });
      }
      setLoading(false);
    });
  }, []);

  const openLastLocation = function() {
    if (stats.lastLat && stats.lastLng) {
      window.open('https://maps.google.com/?q=' + stats.lastLat + ',' + stats.lastLng);
    }
  };

  const tips = [
    'Always share your location with a trusted contact when going out at night.',
    'Keep your phone charged above 20% at all times.',
    'Save emergency numbers on speed dial.',
    'Trust your instincts — if something feels wrong, leave immediately.',
    'Walk in well-lit and populated areas whenever possible.',
    'Let someone know your route and expected arrival time.',
  ];

  const featureUsage = [
    { name: 'SOS Button', pct: 80, color: '#E24B4A' },
    { name: 'Voice Detection', pct: 60, color: '#185FA5' },
    { name: 'Safe Route', pct: 45, color: '#3B6D11' },
    { name: 'Fake Call', pct: 30, color: '#BA7517' },
    { name: 'AI Chatbot', pct: 20, color: '#533AB7' },
  ];

  return (
    <div style={{ width:'100%', maxWidth:480, marginTop:16 }}>

      {/* Stats Cards */}
      <div style={{ border:'0.5px solid #ddd', borderRadius:16, padding:20, backgroundColor:'#fff', marginBottom:16 }}>
        <h3 style={{ fontSize:16, fontWeight:600, color:'#333', marginBottom:16 }}>📊 Safety Dashboard</h3>

        {loading ? (
          <p style={{ fontSize:13, color:'#888', textAlign:'center' }}>Loading your data...</p>
        ) : (
          <div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:20 }}>
              <div style={{ backgroundColor:'#fff0f0', borderRadius:10, padding:'12px 8px', textAlign:'center' }}>
                <p style={{ fontSize:24, fontWeight:'bold', color:'#E24B4A', margin:0 }}>{stats.totalSOS}</p>
                <p style={{ fontSize:11, color:'#E24B4A', margin:'4px 0 0' }}>SOS Alerts</p>
              </div>
              <div style={{ backgroundColor:'#f0fff4', borderRadius:10, padding:'12px 8px', textAlign:'center' }}>
                <p style={{ fontSize:24, fontWeight:'bold', color:'#3B6D11', margin:0 }}>{stats.safeDays}</p>
                <p style={{ fontSize:11, color:'#3B6D11', margin:'4px 0 0' }}>Days Since SOS</p>
              </div>
              <div style={{ backgroundColor:'#E6F1FB', borderRadius:10, padding:'12px 8px', textAlign:'center' }}>
                <p style={{ fontSize:24, fontWeight:'bold', color:'#185FA5', margin:0 }}>11</p>
                <p style={{ fontSize:11, color:'#185FA5', margin:'4px 0 0' }}>Features</p>
              </div>
            </div>

            {stats.lastSOS && (
              <div style={{ backgroundColor:'#f9f9f9', borderRadius:10, padding:12, marginBottom:16 }}>
                <p style={{ fontSize:13, fontWeight:600, color:'#333', margin:'0 0 4px' }}>Last SOS Alert</p>
                <p style={{ fontSize:12, color:'#888', margin:'0 0 8px' }}>{stats.lastSOS}</p>
                {stats.lastLat && (
                  <button
                    onClick={openLastLocation}
                    style={{ fontSize:12, color:'#185FA5', background:'none', border:'none', padding:0, cursor:'pointer', fontWeight:500 }}
                  >
                    View last location on map →
                  </button>
                )}
              </div>
            )}

            {!stats.lastSOS && (
              <div style={{ backgroundColor:'#f0fff4', borderRadius:10, padding:12, marginBottom:16, textAlign:'center' }}>
                <p style={{ fontSize:13, color:'#3B6D11', margin:0, fontWeight:500 }}>✅ No SOS triggered yet — You're safe!</p>
              </div>
            )}

            {/* Feature Usage */}
            <div style={{ backgroundColor:'#fff', border:'0.5px solid #eee', borderRadius:10, padding:14 }}>
              <p style={{ fontSize:13, fontWeight:600, color:'#333', margin:'0 0 12px' }}>Feature Usage</p>
              {featureUsage.map(function(f, i) {
                return (
                  <div key={i} style={{ marginBottom:10 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ fontSize:12, color:'#555' }}>{f.name}</span>
                      <span style={{ fontSize:12, color:'#888' }}>{f.pct}%</span>
                    </div>
                    <div style={{ height:6, backgroundColor:'#f0f0f0', borderRadius:3 }}>
                      <div style={{ height:6, backgroundColor: f.color, borderRadius:3, width: f.pct + '%' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Safety Tips */}
      <div style={{ border:'0.5px solid #ddd', borderRadius:16, padding:20, backgroundColor:'#fff', marginBottom:16 }}>
        <h3 style={{ fontSize:16, fontWeight:600, color:'#333', marginBottom:12 }}>💡 Daily Safety Tips</h3>
        {tips.map(function(tip, i) {
          return (
            <div key={i} style={{ display:'flex', gap:10, padding:'10px 0', borderBottom: i < tips.length - 1 ? '0.5px solid #f0f0f0' : 'none' }}>
              <span style={{ fontSize:16, flexShrink:0 }}>✅</span>
              <p style={{ fontSize:13, color:'#555', margin:0, lineHeight:1.5 }}>{tip}</p>
            </div>
          );
        })}
      </div>

      {/* App Info */}
      <div style={{ border:'0.5px solid #ddd', borderRadius:16, padding:20, backgroundColor:'#fff', marginBottom:16, textAlign:'center' }}>
        <p style={{ fontSize:32, margin:'0 0 8px' }}>🛡️</p>
        <p style={{ fontSize:15, fontWeight:600, color:'#333', margin:'0 0 4px' }}>Women Safety App</p>
        <p style={{ fontSize:12, color:'#888', margin:'0 0 12px' }}>Protecting you with AI-powered features</p>
        <div style={{ display:'flex', justifyContent:'center', gap:20, flexWrap:'wrap' }}>
          <div style={{ textAlign:'center' }}>
            <p style={{ fontSize:20, fontWeight:'bold', color:'#E24B4A', margin:0 }}>11</p>
            <p style={{ fontSize:11, color:'#888', margin:'2px 0 0' }}>Features</p>
          </div>
          <div style={{ textAlign:'center' }}>
            <p style={{ fontSize:20, fontWeight:'bold', color:'#3B6D11', margin:0 }}>24/7</p>
            <p style={{ fontSize:11, color:'#888', margin:'2px 0 0' }}>Protection</p>
          </div>
          <div style={{ textAlign:'center' }}>
            <p style={{ fontSize:20, fontWeight:'bold', color:'#185FA5', margin:0 }}>AI</p>
            <p style={{ fontSize:11, color:'#888', margin:'2px 0 0' }}>Powered</p>
          </div>
        </div>
      </div>

    </div>
  );
}