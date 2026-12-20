import { useState, useRef } from 'react';

export default function CheckInTimer({ onSOSTrigger }) {
  const [active, setActive] = useState(false);
  const [duration, setDuration] = useState(10);
  const [countdown, setCountdown] = useState(0);
  const [phase, setPhase] = useState('idle');
  const timerRef = useRef(null);
  const countdownRef = useRef(null);

  const startTimer = function() {
    setActive(true);
    setPhase('waiting');
    setCountdown(duration * 60);

    countdownRef.current = setInterval(function() {
      setCountdown(function(prev) {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    timerRef.current = setTimeout(function() {
      setPhase('warning');
      setCountdown(30);
      countdownRef.current = setInterval(function() {
        setCountdown(function(prev) {
          if (prev <= 1) {
            clearInterval(countdownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      timerRef.current = setTimeout(function() {
        setPhase('triggered');
        setActive(false);
        onSOSTrigger();
      }, 30000);
    }, duration * 60 * 1000);
  };

  const checkIn = function() {
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
    setPhase('checkedin');
    setActive(false);
    setTimeout(function() {
      setPhase('idle');
      setCountdown(0);
    }, 3000);
  };

  const stopTimer = function() {
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
    setActive(false);
    setPhase('idle');
    setCountdown(0);
  };

  const formatTime = function(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  };

  return (
    <div style={{ width:'100%', maxWidth:480, border:'0.5px solid #ddd', borderRadius:16, padding:20, marginTop:16, backgroundColor:'#fff' }}>
      <h3 style={{ fontSize:16, fontWeight:600, color:'#333', marginBottom:4 }}>🌙 Safe Check-in Timer</h3>
      <p style={{ fontSize:12, color:'#888', marginBottom:16 }}>Auto-triggers SOS if you don't check in on time</p>

      {phase === 'idle' && (
        <div>
          <label style={{ fontSize:13, color:'#555', fontWeight:500 }}>Set timer duration (minutes):</label>
          <div style={{ display:'flex', gap:8, margin:'10px 0 16px', flexWrap:'wrap' }}>
            {[5, 10, 15, 30, 60].map(function(d) {
              return (
                <button
                  key={d}
                  onClick={function() { setDuration(d); }}
                  style={{ padding:'8px 16px', backgroundColor: duration === d ? '#E24B4A' : '#f5f5f5', color: duration === d ? '#fff' : '#555', border: duration === d ? 'none' : '0.5px solid #ddd', borderRadius:8, fontSize:13, cursor:'pointer', fontWeight: duration === d ? 600 : 400 }}
                >
                  {d} min
                </button>
              );
            })}
          </div>
          <button
            onClick={startTimer}
            style={{ width:'100%', padding:12, backgroundColor:'#E24B4A', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}
          >
            Start {duration} Min Timer
          </button>
        </div>
      )}

      {phase === 'waiting' && (
        <div style={{ textAlign:'center' }}>
          <div style={{ width:100, height:100, borderRadius:'50%', border:'4px solid #E24B4A', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', flexDirection:'column' }}>
            <span style={{ fontSize:20, fontWeight:'bold', color:'#E24B4A' }}>{formatTime(countdown)}</span>
            <span style={{ fontSize:10, color:'#aaa' }}>remaining</span>
          </div>
          <p style={{ fontSize:13, color:'#555', marginBottom:16 }}>Check in before timer ends or SOS will trigger!</p>
          <div style={{ display:'flex', gap:10 }}>
            <button
              onClick={checkIn}
              style={{ flex:1, padding:12, backgroundColor:'#3B6D11', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}
            >
              I'm Safe — Check In
            </button>
            <button
              onClick={stopTimer}
              style={{ padding:'12px 16px', backgroundColor:'#fff', color:'#888', border:'0.5px solid #ddd', borderRadius:8, fontSize:13, cursor:'pointer' }}
            >
              Stop
            </button>
          </div>
        </div>
      )}

      {phase === 'warning' && (
        <div style={{ textAlign:'center', backgroundColor:'#fff0f0', borderRadius:12, padding:20 }}>
          <p style={{ fontSize:22 }}>⚠️</p>
          <p style={{ fontSize:16, fontWeight:'bold', color:'#E24B4A', margin:'0 0 8px' }}>ARE YOU SAFE?</p>
          <p style={{ fontSize:28, fontWeight:'bold', color:'#E24B4A', margin:'0 0 8px' }}>{countdown}s</p>
          <p style={{ fontSize:13, color:'#555', marginBottom:16 }}>SOS will trigger if you don't respond!</p>
          <button
            onClick={checkIn}
            style={{ width:'100%', padding:14, backgroundColor:'#3B6D11', color:'#fff', border:'none', borderRadius:8, fontSize:16, fontWeight:'bold', cursor:'pointer' }}
          >
            YES I'M SAFE!
          </button>
        </div>
      )}

      {phase === 'checkedin' && (
        <div style={{ textAlign:'center', padding:20 }}>
          <p style={{ fontSize:32 }}>✅</p>
          <p style={{ fontSize:16, fontWeight:600, color:'#3B6D11' }}>Checked in successfully!</p>
          <p style={{ fontSize:13, color:'#888' }}>You're marked safe.</p>
        </div>
      )}

      {phase === 'triggered' && (
        <div style={{ textAlign:'center', padding:20 }}>
          <p style={{ fontSize:32 }}>🚨</p>
          <p style={{ fontSize:16, fontWeight:600, color:'#E24B4A' }}>SOS Triggered!</p>
          <p style={{ fontSize:13, color:'#888' }}>No check-in received. Emergency alert sent.</p>
        </div>
      )}
    </div>
  );
}