import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async function() {
    if (!email || !password) { setError('Please enter email and password'); return; }
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch(err) {
      setError(err.message.replace('Firebase: ', '').replace(' (auth/invalid-credential).', '').replace(' (auth/email-already-in-use).', ' Email already registered.'));
    }
    setLoading(false);
  };

  return (
    <div style={{
  minHeight:'100vh',
  display:'flex',
  flexDirection:'column',
  alignItems:'center',
  justifyContent:'center',

  backgroundImage:'url("https://res.cloudinary.com/dx9r4mrxm/image/upload/f_auto,q_auto/1000035222_ddz0up")',
  backgroundSize:'cover',
  backgroundPosition:'center',
  backgroundRepeat:'no-repeat',
  backgroundColor:'rgba(0,0,0,0.5)',
  backgroundBlendMode:'overlay',

  padding:'24px 16px',
  position:'relative',
  overflow:'hidden'
}}>

      {/* Background circles */}
      <div style={{ position:'absolute', top:-80, right:-80, width:300, height:300, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.05)' }} />
      <div style={{ position:'absolute', bottom:-100, left:-60, width:350, height:350, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.04)' }} />
      <div style={{ position:'absolute', top:'30%', left:-40, width:150, height:150, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.04)' }} />

      {/* Logo */}
      <div style={{ animation:'fadeIn 0.8s ease', marginBottom:8, textAlign:'center' }}>
        <div style={{ width:90, height:90, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', border:'2px solid rgba(255,255,255,0.3)', backdropFilter:'blur(10px)' }}>
          <span style={{ fontSize:44 }}>👩</span>
        </div>
        <h1 style={{ fontSize:30, fontWeight:'bold', color:'rgb(255, 255, 255)', margin:0, letterSpacing:1 }}>Women Safety</h1>
        <p style={{ fontSize:14, color:'rgba(255,255,255,0.8)', margin:'6px 0 0', fontStyle:'italic' }}>Stay Safe. Stay Connected. Stay Strong.</p>
      </div>

      {/* Card */}
      <div style={{ width:'100%', maxWidth:400, background:'linear-gradient(135deg, rgba(243,229,245,0.9), rgba(252,228,236,0.9))',
backdropFilter:'blur(25px)',
border:'1px solid rgba(255,255,255,0.3)', borderRadius:24, padding:32, animation:'fadeIn 1s ease', backdropFilter:'blur(20px)', boxShadow:'0 20px 60px rgba(0,0,0,0.3)', marginTop:16 }}>

        <h2 style={{ fontSize:20, fontWeight:700, color:'#1A237E', marginBottom:6, textAlign:'center' }}>
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p style={{ fontSize:13, color:'#888', textAlign:'center', marginBottom:24 }}>
          {isRegister ? 'Join thousands of women staying safe' : 'Your safety companion is waiting'}
        </p>

        {error && (
          <div style={{ backgroundColor:'#fff0f0', border:'1px solid #ffcdd2', borderRadius:10, padding:'10px 14px', marginBottom:16 }}>
            <p style={{ color:'#D32F2F', fontSize:13, margin:0 }}>⚠️ {error}</p>
          </div>
        )}

        <div style={{ marginBottom:16 }}>
          <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#1A237E', marginBottom:6, textTransform:'uppercase', letterSpacing:0.5 }}>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={function(e) { setEmail(e.target.value); }}
            onKeyDown={function(e) { if (e.key === 'Enter') handleAuth(); }}
            style={{ width:'100%', padding:'13px 16px', border:'2px solid #e8eaf6', borderRadius:12, fontSize:14, outline:'none', backgroundColor:'#f8f9ff', transition:'border-color 0.2s' }}
          />
        </div>

        <div style={{ marginBottom:24 }}>
          <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#1A237E', marginBottom:6, textTransform:'uppercase', letterSpacing:0.5 }}>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={function(e) { setPassword(e.target.value); }}
            onKeyDown={function(e) { if (e.key === 'Enter') handleAuth(); }}
            style={{ width:'100%', padding:'13px 16px', border:'2px solid #e8eaf6', borderRadius:12, fontSize:14, outline:'none', backgroundColor:'#f8f9ff' }}
          />
        </div>

        <button
          onClick={handleAuth}
          disabled={loading}
          style={{ width:'100%', padding:'14px 0', background: loading ? '#ccc' : 'linear-gradient(135deg, #D32F2F, #1A237E)', color:'#fff', border:'none', borderRadius:12, fontSize:16, fontWeight:700, cursor: loading ? 'not-allowed' : 'pointer', letterSpacing:0.5, boxShadow: loading ? 'none' : '0 4px 15px rgba(211,47,47,0.4)' }}
        >
          {loading ? '⏳ Please wait...' : (isRegister ? '🚀 Create Account' : '🔐 Login Safely')}
        </button>

        <div style={{ textAlign:'center', marginTop:20 }}>
          <span style={{ fontSize:13, color:'#888' }}>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          </span>
          <span
            onClick={function() { setIsRegister(!isRegister); setError(''); }}
            style={{ fontSize:13, color:'#D32F2F', fontWeight:700, cursor:'pointer' }}
          >
            {isRegister ? 'Login' : 'Register'}
          </span>
        </div>

        <div style={{ marginTop:20, padding:'12px 16px', backgroundColor:'#f3f4ff', borderRadius:10, textAlign:'center' }}>
          <p style={{ fontSize:11, color:'#1A237E', margin:0, lineHeight:1.6 }}>
            🔒 Your data is encrypted and secure. We never share your information.
          </p>
        </div>
      </div>

      <p style={{ color:'rgba(255,255,255,0.6)', fontSize:11, marginTop:20, textAlign:'center' }}>
        Women Safety App v1.0 • Protected by AI
      </p>
    </div>
  );
}