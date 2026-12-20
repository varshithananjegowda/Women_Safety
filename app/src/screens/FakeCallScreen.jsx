import { useState, useEffect, useRef } from 'react';

export default function FakeCallScreen({ onClose }) {
  const [callState, setCallState] = useState('ringing');
  const [timer, setTimer] = useState(0);
  const audioCtxRef = useRef(null);
  const ringtoneRef = useRef(null);

  const playRingtone = function() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      const playBeep = function(startTime, freq1, freq2, duration) {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.frequency.value = freq1;
        osc2.frequency.value = freq2;
        osc1.type = 'sine';
        osc2.type = 'sine';

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + duration - 0.05);
        gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + duration);
        osc2.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      const ringPattern = function(offset) {
        playBeep(now + offset, 880, 1100, 0.4);
        playBeep(now + offset + 0.5, 880, 1100, 0.4);
        playBeep(now + offset + 1.0, 660, 880, 0.4);
        playBeep(now + offset + 1.5, 660, 880, 0.4);
      };

      ringPattern(0);
      ringPattern(2.5);
      ringPattern(5.0);
      ringPattern(7.5);

      ringtoneRef.current = setInterval(function() {
        const t = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const g = ctx.createGain();
        osc1.connect(g); osc2.connect(g); g.connect(ctx.destination);
        osc1.frequency.value = 880; osc2.frequency.value = 1100;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.05);
        g.gain.linearRampToValueAtTime(0.3, t + 0.35);
        g.gain.linearRampToValueAtTime(0, t + 0.4);
        osc1.start(t); osc2.start(t);
        osc1.stop(t + 0.4); osc2.stop(t + 0.4);
      }, 2000);

    } catch(e) {
      console.log('Audio not supported');
    }
  };

  const stopRingtone = function() {
    if (ringtoneRef.current) clearInterval(ringtoneRef.current);
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch(e) {}
    }
  };

  useEffect(function() {
    playRingtone();
    return function() { stopRingtone(); };
  }, []);

  useEffect(function() {
    if (callState === 'answered') {
      stopRingtone();
      const interval = setInterval(function() {
        setTimer(function(t) { return t + 1; });
      }, 1000);
      return function() { clearInterval(interval); };
    }
  }, [callState]);

  const formatTime = function(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  };

  const answerCall = function() {
    stopRingtone();
    setCallState('answered');
  };

  const endCall = function() {
    stopRingtone();
    setCallState('ended');
    setTimeout(function() { onClose(); }, 1500);
  };

  return (
    <div style={{ position:'fixed', top:0, left:0, right:0, bottom:0, background:'linear-gradient(180deg, #1a1a3e 0%, #0d0d1a 100%)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-between', padding:'60px 24px 48px', zIndex:9999 }}>

      {/* Ringing ripple effect */}
      {callState === 'ringing' && (
        <div style={{ position:'absolute', top:'28%', left:'50%', transform:'translate(-50%, -50%)' }}>
          {[1,2,3].map(function(i) {
            return (
              <div key={i} style={{ position:'absolute', width: 90 + i * 50 + 'px', height: 90 + i * 50 + 'px', borderRadius:'50%', border:'2px solid rgba(211,47,47,' + (0.4 - i * 0.1) + ')', top: '50%', left:'50%', transform:'translate(-50%,-50%)', animation:'ringPulse 1.5s infinite', animationDelay: i * 0.3 + 's' }} />
            );
          })}
        </div>
      )}

      {/* Caller info */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16, zIndex:1 }}>
        <div style={{ width:100, height:100, borderRadius:'50%', background:'linear-gradient(135deg, #D32F2F, #FF6F00)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:44, boxShadow:'0 0 30px rgba(211,47,47,0.5)', animation: callState === 'ringing' ? 'ringPulse 1.5s infinite' : 'none' }}>
          👩
        </div>
        <div style={{ textAlign:'center' }}>
          <h2 style={{ fontSize:28, fontWeight:'bold', color:'#fff', margin:0 }}>Mom</h2>
          <p style={{ fontSize:14, color:'rgba(255,255,255,0.6)', margin:'6px 0 0' }}>+91 98765 43210</p>
        </div>
        <p style={{ fontSize:15, color:'rgba(255,255,255,0.8)', margin:0, fontStyle:'italic' }}>
          {callState === 'ringing' && '📲 Incoming Call...'}
          {callState === 'answered' && '🟢 ' + formatTime(timer)}
          {callState === 'ended' && 'Call Ended'}
        </p>

        {callState === 'ringing' && (
          <div style={{ display:'flex', gap:5, marginTop:4 }}>
            {[0,1,2,3,4].map(function(i) {
              return (
                <div key={i} style={{ width:4, height:20, backgroundColor:'#D32F2F', borderRadius:2, animation:'wave 0.8s infinite', animationDelay: i * 0.12 + 's' }} />
              );
            })}
          </div>
        )}
      </div>

      {/* Script message */}
      {callState === 'answered' && (
        <div style={{ backgroundColor:'rgba(255,255,255,0.1)', borderRadius:16, padding:'18px 24px', textAlign:'center', maxWidth:300, backdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,0.15)' }}>
          <p style={{ color:'#fff', fontSize:15, lineHeight:1.7, margin:0 }}>
            "Hey! I'm right outside your location. Come out quickly, I'm waiting in the car!"
          </p>
          <p style={{ color:'rgba(255,255,255,0.5)', fontSize:11, marginTop:10, margin:'10px 0 0' }}>
            🎭 Pretend this is a real call to escape safely
          </p>
        </div>
      )}

      {/* Buttons */}
      <div style={{ display:'flex', gap:60, alignItems:'center', zIndex:1 }}>
        {callState === 'ringing' && (
          <>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
              <button
                onClick={endCall}
                style={{ width:70, height:70, borderRadius:'50%', backgroundColor:'#D32F2F', border:'none', fontSize:28, cursor:'pointer', boxShadow:'0 4px 20px rgba(211,47,47,0.6)', display:'flex', alignItems:'center', justifyContent:'center' }}
              >
                📵
              </button>
              <span style={{ color:'rgba(255,255,255,0.7)', fontSize:13 }}>Decline</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
              <button
                onClick={answerCall}
                style={{ width:70, height:70, borderRadius:'50%', backgroundColor:'#2e7d32', border:'none', fontSize:28, cursor:'pointer', boxShadow:'0 4px 20px rgba(46,125,50,0.6)', display:'flex', alignItems:'center', justifyContent:'center' }}
              >
                📞
              </button>
              <span style={{ color:'rgba(255,255,255,0.7)', fontSize:13 }}>Answer</span>
            </div>
          </>
        )}

        {callState === 'answered' && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
            <button
              onClick={endCall}
              style={{ width:70, height:70, borderRadius:'50%', backgroundColor:'#D32F2F', border:'none', fontSize:28, cursor:'pointer', boxShadow:'0 4px 20px rgba(211,47,47,0.6)', display:'flex', alignItems:'center', justifyContent:'center' }}
            >
              📵
            </button>
            <span style={{ color:'rgba(255,255,255,0.7)', fontSize:13 }}>End Call</span>
          </div>
        )}

        {callState === 'ended' && (
          <p style={{ color:'rgba(255,255,255,0.7)', fontSize:16 }}>Returning to app...</p>
        )}
      </div>
    </div>
  );
}