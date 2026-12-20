import { useState, useEffect, useRef } from 'react';

export default function VoiceDetection({ onTrigger }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('idle');
  const [detectedWord, setDetectedWord] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [micPermission, setMicPermission] = useState('unknown');
  const recognitionRef = useRef(null);
  const restartTimerRef = useRef(null);

  const triggerWords = ['help', 'help me', 'bachao', 'save me', 'danger', 'stop', 'leave me', 'leave', 'emergency'];

  const checkTrigger = function(text) {
    const lower = text.toLowerCase();
    for (let i = 0; i < triggerWords.length; i++) {
      if (lower.includes(triggerWords[i])) {
        return triggerWords[i];
      }
    }
    return null;
  };

  const requestMicPermission = async function() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(function(track) { track.stop(); });
      setMicPermission('granted');
      return true;
    } catch(err) {
      setMicPermission('denied');
      setErrorMsg('Microphone access denied! Please allow microphone in browser settings and try again.');
      return false;
    }
  };

  const startListening = async function() {
    setErrorMsg('');
    setDetectedWord('');
    setTranscript('');

    const permitted = await requestMicPermission();
    if (!permitted) return;

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setErrorMsg('Voice detection not supported in this browser. Please use Chrome or Edge.');
      setStatus('unsupported');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    const startRecognition = function() {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';
      recognition.maxAlternatives = 3;

      recognition.onstart = function() {
        setListening(true);
        setStatus('listening');
        setErrorMsg('');
      };

      recognition.onresult = function(event) {
        let allText = '';
        for (let i = 0; i < event.results.length; i++) {
          for (let j = 0; j < event.results[i].length; j++) {
            allText += event.results[i][j].transcript + ' ';
          }
        }
        const trimmed = allText.trim();
        setTranscript(trimmed);

        const found = checkTrigger(trimmed);
        if (found) {
          setDetectedWord(found);
          setStatus('triggered');
          recognition.stop();
          if (recognitionRef.current) {
            recognitionRef.current = null;
          }
          clearTimeout(restartTimerRef.current);
          if (onTrigger) onTrigger(found);
        }
      };

      recognition.onerror = function(event) {
        if (event.error === 'not-allowed') {
          setErrorMsg('Microphone blocked! Go to browser settings and allow microphone for localhost.');
          setStatus('blocked');
          setListening(false);
        } else if (event.error === 'no-speech') {
          setErrorMsg('');
        } else if (event.error === 'network') {
          setErrorMsg('Network error. Speech recognition needs internet connection.');
          setStatus('error');
          setListening(false);
        } else {
          setErrorMsg('Error: ' + event.error + '. Restarting...');
        }
      };

      recognition.onend = function() {
        if (status === 'triggered') return;
        if (recognitionRef.current && listening) {
          restartTimerRef.current = setTimeout(function() {
            try {
              recognitionRef.current.start();
            } catch(e) {}
          }, 300);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch(e) {
        setErrorMsg('Could not start microphone: ' + e.message);
        setStatus('error');
      }
    };

    startRecognition();
  };

  const stopListening = function() {
    clearTimeout(restartTimerRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
      recognitionRef.current = null;
    }
    setListening(false);
    setStatus('stopped');
    setTranscript('');
  };

  const reset = function() {
    stopListening();
    setStatus('idle');
    setTranscript('');
    setDetectedWord('');
    setErrorMsg('');
  };

  useEffect(function() {
    return function() {
      clearTimeout(restartTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
    };
  }, []);

  return (
    <div style={{ width:'100%', maxWidth:480, borderRadius:20, overflow:'hidden', marginTop:16, animation:'fadeIn 0.4s ease', boxShadow:'0 4px 20px rgba(106,27,154,0.15)' }}>

      {/* Header */}
      <div style={{ background:'linear-gradient(135deg, #6A1B9A, #4527A0)', padding:'16px 20px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h3 style={{ fontSize:16, fontWeight:700, color:'#fff', margin:0 }}>🎙️ Voice Detection</h3>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', margin:0 }}>Say trigger words to auto-activate SOS</p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6, backgroundColor:'rgba(255,255,255,0.15)', padding:'4px 10px', borderRadius:20 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', backgroundColor: listening ? '#69f0ae' : status === 'triggered' ? '#ff5252' : '#aaa', animation: listening ? 'blink 1s infinite' : 'none' }} />
            <span style={{ fontSize:11, color:'#fff', fontWeight:600 }}>
              {listening ? 'LIVE' : status === 'triggered' ? 'ALERT' : 'OFF'}
            </span>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor:'#fff', padding:20 }}>

        {/* Mic permission warning */}
        {micPermission === 'denied' && (
          <div style={{ backgroundColor:'#fff0f0', border:'1px solid #ffcdd2', borderRadius:10, padding:12, marginBottom:14 }}>
            <p style={{ fontSize:13, color:'#D32F2F', fontWeight:600, margin:'0 0 4px' }}>🚫 Microphone Access Required</p>
            <p style={{ fontSize:12, color:'#888', margin:'0 0 8px' }}>Follow these steps to allow microphone:</p>
            <p style={{ fontSize:12, color:'#555', margin:'0 0 3px' }}>1. Click the 🔒 icon in browser address bar</p>
            <p style={{ fontSize:12, color:'#555', margin:'0 0 3px' }}>2. Find "Microphone" → set to "Allow"</p>
            <p style={{ fontSize:12, color:'#555', margin:0 }}>3. Refresh the page and try again</p>
          </div>
        )}

        {/* Error message */}
        {errorMsg !== '' && micPermission !== 'denied' && (
          <div style={{ backgroundColor:'#fff8e1', border:'1px solid #ffe082', borderRadius:10, padding:10, marginBottom:14 }}>
            <p style={{ fontSize:12, color:'#F57F17', margin:0 }}>{errorMsg}</p>
          </div>
        )}

        {/* Status display */}
        <div style={{ backgroundColor:'#f8f4ff', borderRadius:14, padding:16, marginBottom:16, minHeight:80, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', border:'1px solid rgba(106,27,154,0.1)' }}>
          {status === 'idle' && (
            <div>
              <p style={{ fontSize:22, margin:'0 0 6px' }}>🎤</p>
              <p style={{ color:'#aaa', fontSize:13, margin:0 }}>Press Start to activate voice monitoring</p>
            </div>
          )}

          {status === 'listening' && (
            <div style={{ width:'100%' }}>
              <div style={{ display:'flex', gap:4, justifyContent:'center', marginBottom:10, height:32, alignItems:'flex-end' }}>
                {[0,1,2,3,4,5,6].map(function(i) {
                  return (
                    <div key={i} style={{ width:5, backgroundColor:'#6A1B9A', borderRadius:3, animation:'wave 0.8s infinite', animationDelay: i * 0.1 + 's', minHeight:6 }} />
                  );
                })}
              </div>
              <p style={{ color:'#6A1B9A', fontSize:13, margin:0, fontWeight:700 }}>🎙️ Actively listening for distress words...</p>
              {transcript && (
                <div style={{ marginTop:8, backgroundColor:'rgba(106,27,154,0.06)', borderRadius:8, padding:'6px 10px' }}>
                  <p style={{ color:'#888', fontSize:11, margin:0, fontStyle:'italic' }}>
                    Heard: "{transcript.slice(-80)}"
                  </p>
                </div>
              )}
              {!transcript && (
                <p style={{ color:'#aaa', fontSize:11, margin:'6px 0 0' }}>Speak clearly near your microphone</p>
              )}
            </div>
          )}

          {status === 'triggered' && (
            <div>
              <p style={{ fontSize:28, margin:'0 0 6px' }}>🚨</p>
              <p style={{ color:'#D32F2F', fontSize:16, fontWeight:900, margin:0 }}>DISTRESS DETECTED!</p>
              <div style={{ backgroundColor:'#fff0f0', borderRadius:8, padding:'4px 12px', margin:'8px 0 4px', display:'inline-block' }}>
                <p style={{ color:'#D32F2F', fontSize:13, margin:0, fontWeight:700 }}>"{detectedWord}"</p>
              </div>
              <p style={{ color:'#2e7d32', fontSize:12, margin:0, fontWeight:600 }}>✅ SOS has been triggered!</p>
            </div>
          )}

          {status === 'stopped' && (
            <div>
              <p style={{ fontSize:22, margin:'0 0 6px' }}>⏹️</p>
              <p style={{ color:'#888', fontSize:13, margin:0 }}>Voice monitoring stopped</p>
            </div>
          )}

          {status === 'blocked' && (
            <div>
              <p style={{ fontSize:22, margin:'0 0 6px' }}>🚫</p>
              <p style={{ color:'#D32F2F', fontSize:13, margin:0, fontWeight:600 }}>Microphone blocked!</p>
              <p style={{ color:'#888', fontSize:11, margin:'4px 0 0' }}>Allow microphone access in browser settings</p>
            </div>
          )}

          {status === 'error' && (
            <div>
              <p style={{ fontSize:22, margin:'0 0 6px' }}>⚠️</p>
              <p style={{ color:'#F57F17', fontSize:13, margin:0 }}>Error occurred. Please try again.</p>
            </div>
          )}
        </div>

        {/* Trigger words */}
        <div style={{ marginBottom:16 }}>
          <p style={{ fontSize:12, color:'#6A1B9A', margin:'0 0 8px', fontWeight:700, textTransform:'uppercase', letterSpacing:0.5 }}>Trigger Words</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {triggerWords.map(function(word, i) {
              return (
                <span key={i} style={{ padding:'4px 12px', backgroundColor: detectedWord === word ? '#6A1B9A' : 'rgba(106,27,154,0.08)', color: detectedWord === word ? '#fff' : '#6A1B9A', borderRadius:20, fontSize:12, fontWeight: detectedWord === word ? 700 : 500, border: detectedWord === word ? 'none' : '1px solid rgba(106,27,154,0.2)' }}>
                  {word}
                </span>
              );
            })}
          </div>
        </div>

        {/* How to use tip */}
        {status === 'listening' && (
          <div style={{ backgroundColor:'#e8f5e9', borderRadius:10, padding:'10px 14px', marginBottom:14 }}>
            <p style={{ fontSize:12, color:'#2e7d32', margin:0, fontWeight:600 }}>💡 Tips for better detection:</p>
            <p style={{ fontSize:11, color:'#555', margin:'4px 0 0', lineHeight:1.6 }}>
              • Speak clearly and loudly<br/>
              • Say the exact words: "help", "bachao", "danger"<br/>
              • Keep microphone close to your mouth<br/>
              • Avoid background noise if possible
            </p>
          </div>
        )}

        {/* Buttons */}
        <div style={{ display:'flex', gap:10 }}>
          {(status === 'idle' || status === 'stopped' || status === 'error') && (
            <button
              onClick={startListening}
              style={{ flex:1, padding:13, background:'linear-gradient(135deg, #6A1B9A, #4527A0)', color:'#fff', border:'none', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 15px rgba(106,27,154,0.3)' }}
            >
              🎙️ Start Monitoring
            </button>
          )}

          {status === 'listening' && (
            <button
              onClick={stopListening}
              style={{ flex:1, padding:13, backgroundColor:'#fff', color:'#6A1B9A', border:'2px solid #6A1B9A', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer' }}
            >
              ⏹ Stop Monitoring
            </button>
          )}

          {status === 'triggered' && (
            <button
              onClick={reset}
              style={{ flex:1, padding:13, background:'linear-gradient(135deg, #2e7d32, #1b5e20)', color:'#fff', border:'none', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer' }}
            >
              ✅ Reset
            </button>
          )}

          {status === 'blocked' && (
            <button
              onClick={reset}
              style={{ flex:1, padding:13, backgroundColor:'#fff', color:'#D32F2F', border:'2px solid #D32F2F', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer' }}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}