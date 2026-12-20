import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { auth, db } from '../services/firebase';
import FakeCallScreen from './FakeCallScreen';
import MapScreen from './MapScreen';
import VoiceDetection from './VoiceDetection';
import AIChatbot from './AIChatbot';
import PoliceCall from './PoliceCall';
import LiveLocationShare from './LiveLocationShare';
import CheckInTimer from './CheckInTimer';
import SafetyDashboard from './SafetyDashboard';
import SafetyNewsFeed from './SafetyNewsFeed';

export default function HomeScreen() {
  const [location, setLocation] = useState(null);
  const [sosActive, setSosActive] = useState(false);
  const [status, setStatus] = useState('');
  const [showContacts, setShowContacts] = useState(false);
  const [showFakeCall, setShowFakeCall] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showPolice, setShowPolice] = useState(false);
  const [showLiveShare, setShowLiveShare] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showNewsFeed, setShowNewsFeed] = useState(false);
  const [contacts, setContacts] = useState([
    { name: 'Mom', phone: '' },
    { name: 'Friend', phone: '' }
  ]);
  const [userName, setUserName] = useState('');

  useEffect(function() {
    const user = auth.currentUser;
    if (user) {
      const name = user.email ? user.email.split('@')[0] : 'User';
      setUserName(name.charAt(0).toUpperCase() + name.slice(1));
    }

    let pressCount = 0;
    let pressTimer = null;
    const handleKeyPress = function(e) {
      if (e.key === 's' || e.key === 'S') {
        pressCount++;
        clearTimeout(pressTimer);
        pressTimer = setTimeout(function() { pressCount = 0; }, 1000);
        if (pressCount >= 3) {
          pressCount = 0;
          if (!sosActive) { triggerSOS(); }
        }
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return function() { window.removeEventListener('keydown', handleKeyPress); };
  }, [sosActive]);

  const saveToFirebase = function(lat, lng) {
    const user = auth.currentUser;
    set(ref(db, 'sos/' + user.uid), {
      email: user.email, lat: lat, lng: lng,
      time: new Date().toISOString(), status: 'EMERGENCY'
    });
    setStatus('Sending SMS to contacts...');
    fetch('http://localhost:8000/send-sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contacts: contacts, lat: lat, lng: lng, email: user.email })
    })
    .then(function(res) { return res.json(); })
    .then(function() { setStatus('SOS ACTIVE — SMS sent to contacts!'); })
    .catch(function() { setStatus('SOS ACTIVE — Location saved!'); });
  };

  const triggerSOS = function() {
    setSosActive(true);
    setStatus('Getting your location...');
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({ lat: lat, lng: lng });
        saveToFirebase(lat, lng);
      },
      function() {
        const lat = 12.9716; const lng = 77.5946;
        setLocation({ lat: lat, lng: lng });
        saveToFirebase(lat, lng);
      }
    );
  };

  const cancelSOS = function() { setSosActive(false); setStatus(''); setLocation(null); };

  const openMaps = function() {
    if (location) window.open('https://maps.google.com/?q=' + location.lat + ',' + location.lng);
  };

  const updateContact = function(index, value) {
    const updated = [...contacts];
    updated[index].phone = value;
    setContacts(updated);
  };

  const features = [
    { icon:'👥', label:'Contacts', show: showContacts, toggle: function() { setShowContacts(!showContacts); }, color:'#1A237E' },
    { icon:'🗺️', label:'Safe Route', show: showMap, toggle: function() { setShowMap(true); }, color:'#2e7d32' },
    { icon:'📞', label:'Fake Call', show: showFakeCall, toggle: function() { setShowFakeCall(true); }, color:'#F57F17' },
    { icon:'🎙️', label: showVoice ? 'Voice ON' : 'Voice', show: showVoice, toggle: function() { setShowVoice(!showVoice); }, color:'#6A1B9A' },
    { icon:'🤖', label:'AI Chat', show: showChatbot, toggle: function() { setShowChatbot(!showChatbot); }, color:'#00695C' },
    { icon:'👮', label:'Police', show: showPolice, toggle: function() { setShowPolice(!showPolice); }, color:'#1565C0' },
    { icon:'📍', label:'Live Share', show: showLiveShare, toggle: function() { setShowLiveShare(!showLiveShare); }, color:'#D32F2F' },
    { icon:'🌙', label:'Check-in', show: showCheckIn, toggle: function() { setShowCheckIn(!showCheckIn); }, color:'#4527A0' },
    { icon:'📊', label:'Dashboard', show: showDashboard, toggle: function() { setShowDashboard(!showDashboard); }, color:'#00838F' },
    { icon:'📰', label:'News Feed', show: showNewsFeed, toggle: function() { setShowNewsFeed(!showNewsFeed); }, color:'#BF360C' },
  ];

  return (
    <div style={{
  minHeight:'100vh',
  display:'flex',
  flexDirection:'column',
  alignItems:'center',

  backgroundImage:'url("https://res.cloudinary.com/dx9r4mrxm/image/upload/f_auto,q_auto/1000035229_ntgr05")',
  backgroundSize:'cover',
  backgroundPosition:'center',
  backgroundRepeat:'no-repeat',
  backgroundColor:'rgba(0,0,0,0.65)',
  backgroundBlendMode:'overlay',

  padding:'0 0 40px'
}}>

      {/* Top gradient header */}
      <div style={{ width:'100%', background:'linear-gradient(135deg, #1A237E 0%, #D32F2F 100%)', padding:'16px 20px 24px', marginBottom:0 }}>
        <div style={{ maxWidth:480, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:40, height:40, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>
              👩
            </div>
            <div>
              <p style={{ color:'rgba(255,255,255,0.8)', fontSize:12, margin:0 }}>Welcome back</p>
              <p style={{ color:'#fff', fontSize:16, fontWeight:700, margin:0 }}>Hi {userName} 👋</p>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:5, background:'linear-gradient(135deg, #0D47A1, #42A5F5)', padding:'4px 10px', borderRadius:20 }}>
              <div style={{ width:7, height:7, borderRadius:'50%', backgroundColor:'#69f0ae', animation:'blink 1.5s infinite' }} />
              <span style={{ color:'#fff', fontSize:11, fontWeight:600 }}>PROTECTED</span>
            </div>
            <button
              onClick={function() { signOut(auth); }}
              style={{ padding:'6px 14px', backgroundColor:'rgba(255,255,255,0.2)', color:'#fff', border:'1px solid rgba(255,255,255,0.3)', borderRadius:20, fontSize:12, cursor:'pointer', fontWeight:600 }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{ width:'100%', maxWidth:480, padding:'0 16px' }}>

        {/* Status Box */}
        {status !== '' && (
          <div style={{ marginTop:16, padding:14, borderRadius:14, border:'1px solid', backgroundColor: sosActive ? '#fff0f0' : '#f0fff4', borderColor: sosActive ? '#D32F2F' : '#2e7d32', animation:'fadeIn 0.3s ease' }}>
            <p style={{ fontSize:14, fontWeight:600, color: sosActive ? '#D32F2F' : '#2e7d32', margin:0, textAlign:'center' }}>{status}</p>
            {location && (
              <button
                onClick={openMaps}
                style={{ marginTop:10, width:'100%', padding:'8px 0', background:'linear-gradient(135deg, #1A237E, #D32F2F)', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:700, cursor:'pointer' }}
              >
                📍 View Location on Google Maps
              </button>
            )}
          </div>
        )}

        {/* SOS Card */}
        <div style={{ marginTop:20, background:'linear-gradient(135deg, #fff, #fff5f5)', borderRadius:20, padding:24, boxShadow:'0 4px 20px rgba(211,47,47,0.1)', border:'1px solid rgba(211,47,47,0.1)', textAlign:'center' }}>
          <p style={{ fontSize:12, color:'#888', margin:'0 0 4px', textTransform:'uppercase', letterSpacing:1, fontWeight:600 }}>Emergency Alert</p>
          <p style={{ fontSize:13, color:'#aaa', margin:'0 0 20px' }}>Sends live location + SMS instantly</p>

          <div style={{ display:'flex', justifyContent:'center', marginBottom:16 }}>
            <button
              onClick={sosActive ? cancelSOS : triggerSOS}
              style={{ width:170, height:170, borderRadius:'50%', background: sosActive ? 'linear-gradient(135deg, #b71c1c, #880e0e)' : 'linear-gradient(135deg, #D32F2F, #B71C1C)', color:'#fff', fontSize:34, fontWeight:900, border:'none', cursor:'pointer', animation: sosActive ? 'none' : 'pulse 2s infinite', letterSpacing:2, boxShadow: sosActive ? '0 0 0 16px rgba(183,28,28,0.3), 0 0 0 32px rgba(183,28,28,0.1)' : '0 0 0 16px rgba(211,47,47,0.15)' }}
            >
              {sosActive ? 'CANCEL' : 'SOS'}
            </button>
          </div>

          <p style={{ fontSize:13, color: sosActive ? '#D32F2F' : '#aaa', fontWeight: sosActive ? 700 : 400, margin:'0 0 4px' }}>
            {sosActive ? '🚨 EMERGENCY ACTIVE' : 'Tap SOS for emergency'}
          </p>
          <p style={{ fontSize:11, color:'#ccc', margin:0 }}>Press S key 3 times quickly to trigger</p>
        </div>

        {/* Safety Status Card */}
        <div style={{ marginTop:14, background:'linear-gradient(135deg, rgb(232, 242, 245), hsla(212, 87%, 94%, 0.53))', borderRadius:14, padding:'12px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', border:'1px solid rgba(46,125,50,0.2)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:24 }}>🟢</span>
            <div>
              <p style={{ fontSize:13, fontWeight:700, color:'#2e7d32', margin:0 }}>Status: Safe</p>
              <p style={{ fontSize:11, color:'#888', margin:0 }}>All systems active • AI monitoring ON</p>
            </div>
          </div>
          <div style={{ backgroundColor:'rgba(46,125,50,0.1)', padding:'4px 10px', borderRadius:20 }}>
            <span style={{ fontSize:11, color:'#2e7d32', fontWeight:600 }}>✓ SECURE</span>
          </div>
        </div>

        {/* Features Grid */}
        <div style={{ marginTop:20 }}>
          <p style={{ fontSize:13, fontWeight:700, color:'#1A237E', marginBottom:12, textTransform:'uppercase', letterSpacing:0.5 }}>Quick Actions</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr 1fr', gap:8 }}>
            {features.map(function(f, i) {
              return (
                <div
                  key={i}
                  onClick={f.toggle}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'12px 4px', borderRadius:14, cursor:'pointer', gap:5, background: f.show 
  ? 'linear-gradient(135deg, #0D47A1, #42A5F5)' 
  : '#ffffff79',
border: f.show ? 'none' : '1px solid rgba(255, 255, 255, 0.2)', border: f.show ? 'none' : '1px solid #e8e8e8', boxShadow: f.show ? '0 4px 12px rgba(0,0,0,0.2)' : '0 2px 6px rgba(0,0,0,0.06)', transition:'all 0.2s ease' }}
                >
                  <span style={{ fontSize:20 }}>{f.icon}</span>
                  <span style={{ fontSize:10, color: f.show ? '#fff' : f.color, fontWeight: f.show ? 700 : 500, textAlign:'center', lineHeight:1.2 }}>{f.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency Contacts */}
        {showContacts && (
          <div style={{ marginTop:16, backgroundColor:'#fff', border:'1px solid #e8eaf6', borderRadius:16, padding:20, animation:'fadeIn 0.3s ease' }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:'#1A237E', marginBottom:16 }}>👥 Emergency Contacts</h3>
            {contacts.map(function(c, i) {
              return (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg, #1A237E, #D32F2F)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:14, fontWeight:700, flexShrink:0 }}>
                    {c.name.charAt(0)}
                  </div>
                  <span style={{ fontSize:13, fontWeight:600, color:'#333', width:55 }}>{c.name}</span>
                  <input
                    placeholder="+91 phone number"
                    value={c.phone}
                    onChange={function(e) { updateContact(i, e.target.value); }}
                    style={{ flex:1, padding:'9px 12px', border:'1.5px solid #e8eaf6', borderRadius:10, fontSize:13, outline:'none', backgroundColor:'#f8f9ff' }}
                  />
                </div>
              );
            })}
            <button
              onClick={function() { setShowContacts(false); setStatus('Contacts saved!'); }}
              style={{ width:'100%', padding:12, background:'linear-gradient(135deg, #1A237E, #D32F2F)', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', marginTop:6 }}
            >
              Save Contacts
            </button>
          </div>
        )}

        {/* Feature Panels */}
        {showVoice && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <VoiceDetection onTrigger={function() { setShowVoice(false); triggerSOS(); }} />
          </div>
        )}
        {showChatbot && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <AIChatbot onSOSTrigger={function() { setShowChatbot(false); triggerSOS(); }} />
          </div>
        )}
        {showPolice && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <PoliceCall userLocation={location} />
          </div>
        )}
        {showLiveShare && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <LiveLocationShare />
          </div>
        )}
        {showCheckIn && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <CheckInTimer onSOSTrigger={function() { setShowCheckIn(false); triggerSOS(); }} />
          </div>
        )}
        {showDashboard && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <SafetyDashboard />
          </div>
        )}
        {showNewsFeed && (
          <div style={{ animation:'fadeIn 0.3s ease' }}>
            <SafetyNewsFeed userLocation={location} />
          </div>
        )}
      </div>

      {/* Full screen overlays */}
      {showMap && <MapScreen onClose={function() { setShowMap(false); }} />}
      {showFakeCall && <FakeCallScreen onClose={function() { setShowFakeCall(false); }} />}
    </div>
  );
}