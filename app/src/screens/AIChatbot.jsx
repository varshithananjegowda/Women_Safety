import { useState, useEffect, useRef } from 'react';

export default function AIChatbot({ onSOSTrigger }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkInActive, setCheckInActive] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [checkInStatus, setCheckInStatus] = useState('');
  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = function() {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(function() { scrollToBottom(); }, [messages]);

  useEffect(function() {
    addBotMessage("Hi! I'm your AI safety assistant. I can check on you periodically and alert your contacts if you don't respond. Type anything to chat, or start a safety check-in below.");
  }, []);

  const addBotMessage = function(text) {
    setMessages(function(prev) {
      return [...prev, { role: 'bot', text: text, time: new Date().toLocaleTimeString() }];
    });
  };

  const addUserMessage = function(text) {
    setMessages(function(prev) {
      return [...prev, { role: 'user', text: text, time: new Date().toLocaleTimeString() }];
    });
  };

  const sendMessage = async function() {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput('');
    addUserMessage(userText);
    setLoading(true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: 'You are a caring AI safety assistant for a women safety app. Your job is to check on the user, provide emotional support, assess if they are in danger, and give safety tips. Keep responses short (2-3 sentences max). If the user seems scared or in danger, acknowledge it and remind them to press the SOS button or say "help" to trigger emergency alerts. Be warm, supportive and quick.',
          messages: [
            { role: 'user', content: userText }
          ]
        })
      });

      const data = await response.json();
      const botReply = data.content[0].text;
      addBotMessage(botReply);

      const dangerWords = ['help', 'danger', 'scared', 'afraid', 'emergency', 'unsafe', 'following', 'attacked'];
      const lower = userText.toLowerCase();
      for (let i = 0; i < dangerWords.length; i++) {
        if (lower.includes(dangerWords[i])) {
          setTimeout(function() {
            addBotMessage('I noticed you might be in danger! Should I trigger SOS now? Type YES to confirm or press the SOS button directly.');
          }, 1000);
          break;
        }
      }

      if (userText.toLowerCase() === 'yes' && messages.length > 0) {
        const lastBotMsg = messages.filter(function(m) { return m.role === 'bot'; }).pop();
        if (lastBotMsg && lastBotMsg.text.includes('SOS')) {
          onSOSTrigger();
          addBotMessage('SOS triggered! Your emergency contacts are being alerted right now. Stay safe!');
        }
      }

    } catch(err) {
      addBotMessage("I'm having trouble connecting right now. If you're in danger, please press the SOS button immediately!");
    }
    setLoading(false);
  };

  const startCheckIn = function() {
    setCheckInActive(true);
    setCheckInStatus('active');
    setCountdown(30);

    addBotMessage("Safety check-in started! I'll ask you every 30 seconds if you're safe. If you don't respond in time, I'll trigger SOS automatically.");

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
      addBotMessage('ARE YOU SAFE? Please reply within 10 seconds or SOS will be triggered!');
      setCountdown(10);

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
        addBotMessage('No response received! Triggering SOS emergency alert now!');
        setCheckInStatus('triggered');
        setCheckInActive(false);
        onSOSTrigger();
      }, 10000);

    }, 30000);
  };

  const confirmSafe = function() {
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
    setCheckInActive(false);
    setCheckInStatus('safe');
    setCountdown(0);
    addBotMessage("Great! You're marked safe. I'll check again in 30 seconds. Stay alert!");

    timerRef.current = setTimeout(function() {
      startCheckIn();
    }, 30000);
  };

  const stopCheckIn = function() {
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
    setCheckInActive(false);
    setCheckInStatus('');
    setCountdown(0);
    addBotMessage("Safety check-in stopped. Stay safe! Press the SOS button anytime if you need help.");
  };

  return (
    <div style={{ width:'100%', maxWidth:480, border:'0.5px solid #ddd', borderRadius:16, overflow:'hidden', marginTop:16, backgroundColor:'#fff' }}>

      {/* Header */}
      <div style={{ padding:'14px 16px', backgroundColor:'#E24B4A', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', backgroundColor:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>
            🤖
          </div>
          <div>
            <p style={{ color:'#fff', fontWeight:600, fontSize:14, margin:0 }}>AI Safety Assistant</p>
            <p style={{ color:'rgba(255,255,255,0.8)', fontSize:11, margin:0 }}>
              {checkInActive ? 'Check-in active • ' + countdown + 's' : 'Always watching out for you'}
            </p>
          </div>
        </div>
        {checkInStatus === 'active' && (
          <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor:'#fff', animation:'blink 1s infinite' }} />
        )}
      </div>

      {/* Messages */}
      <div style={{ height:280, overflowY:'auto', padding:14, display:'flex', flexDirection:'column', gap:10, backgroundColor:'#fafafa' }}>
        {messages.map(function(msg, i) {
          return (
            <div key={i} style={{ display:'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth:'78%', padding:'10px 14px', borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px', backgroundColor: msg.role === 'user' ? '#E24B4A' : '#fff', color: msg.role === 'user' ? '#fff' : '#333', fontSize:13, lineHeight:1.5, border: msg.role === 'bot' ? '0.5px solid #eee' : 'none' }}>
                <p style={{ margin:0 }}>{msg.text}</p>
                <p style={{ margin:'4px 0 0', fontSize:10, opacity:0.6, textAlign:'right' }}>{msg.time}</p>
              </div>
            </div>
          );
        })}
        {loading && (
          <div style={{ display:'flex', justifyContent:'flex-start' }}>
            <div style={{ padding:'10px 14px', borderRadius:'16px 16px 16px 4px', backgroundColor:'#fff', border:'0.5px solid #eee' }}>
              <div style={{ display:'flex', gap:4 }}>
                {[0,1,2].map(function(i) {
                  return <div key={i} style={{ width:6, height:6, borderRadius:'50%', backgroundColor:'#aaa', animation:'bounce 1s infinite', animationDelay: i * 0.2 + 's' }} />;
                })}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Check-in banner */}
      {checkInActive && countdown > 0 && countdown <= 10 && (
        <div style={{ backgroundColor:'#fff0f0', padding:'10px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', borderTop:'1px solid #fca5a5' }}>
          <p style={{ color:'#E24B4A', fontSize:13, fontWeight:600, margin:0 }}>
            SOS in {countdown}s — Are you safe?
          </p>
          <button
            onClick={confirmSafe}
            style={{ padding:'6px 16px', backgroundColor:'#3B6D11', color:'#fff', border:'none', borderRadius:6, fontSize:13, fontWeight:600, cursor:'pointer' }}
          >
            I'm Safe!
          </button>
        </div>
      )}

      {/* Input */}
      <div style={{ padding:'10px 12px', borderTop:'0.5px solid #eee', backgroundColor:'#fff' }}>
        <div style={{ display:'flex', gap:8, marginBottom:10 }}>
          <input
            placeholder="Type a message..."
            value={input}
            onChange={function(e) { setInput(e.target.value); }}
            onKeyDown={function(e) { if (e.key === 'Enter') sendMessage(); }}
            style={{ flex:1, padding:'9px 12px', border:'0.5px solid #ddd', borderRadius:20, fontSize:13, outline:'none', backgroundColor:'#fafafa' }}
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            style={{ width:38, height:38, borderRadius:'50%', backgroundColor:'#E24B4A', color:'#fff', border:'none', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
          >
            ➤
          </button>
        </div>

        {/* Check-in controls */}
        <div style={{ display:'flex', gap:8 }}>
          {!checkInActive && (
            <button
              onClick={startCheckIn}
              style={{ flex:1, padding:'8px 0', backgroundColor:'#fff0f0', color:'#E24B4A', border:'1px solid #E24B4A', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer' }}
            >
              Start Safety Check-in
            </button>
          )}
          {checkInActive && (
            <>
              <button
                onClick={confirmSafe}
                style={{ flex:1, padding:'8px 0', backgroundColor:'#3B6D11', color:'#fff', border:'none', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer' }}
              >
                I'm Safe ✓
              </button>
              <button
                onClick={stopCheckIn}
                style={{ flex:1, padding:'8px 0', backgroundColor:'#fff', color:'#888', border:'1px solid #ddd', borderRadius:8, fontSize:12, cursor:'pointer' }}
              >
                Stop Check-in
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      `}</style>
    </div>
  );
}