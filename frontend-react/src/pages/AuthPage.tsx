import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';
import ThreeDAuthVisual from '../components/ThreeDAuthVisual';

const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
        await register(name, email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      // Show the exact server error — e.g. "Email is already taken!"
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        (err.response?.data && typeof err.response.data === 'string' ? err.response.data : null) ||
        (err.message === 'Network Error' ? 'Cannot connect to server. Make sure Spring Boot is running on port 8080.' : null) ||
        'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-grid flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      {/* Background orbs */}
      <div style={{ position:'absolute', top:'-20%', left:'-10%', width:'600px', height:'600px', background:'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', borderRadius:'50%', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-20%', right:'-10%', width:'600px', height:'600px', background:'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)', borderRadius:'50%', pointerEvents:'none' }} />

      <div className="animate-fade-up" style={{ width:'100%', maxWidth:'1000px', zIndex:1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px', alignItems: 'center' }}>
        
        {/* Left Column: 3D Holographic AI Sphere Visual (Visible on larger viewports) */}
        <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '500px', justifyContent: 'space-between', border: '1px solid rgba(99,102,241,0.3)', boxShadow: 'var(--glow-blue)' }}>
          <div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'10px', marginBottom:'24px' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', width:'38px', height:'38px', borderRadius:'10px', background:'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Brain size={22} color="white" />
              </div>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: '1.25rem', color: 'white' }}>ResuMatch AI</span>
            </div>
            <h2 className="gradient-text-blue-cyan" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '12px' }}>
              Deep Learning <br />Resume Intelligence.
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
              Evaluating resumes semantically using context-aware sentence transformers instead of archaic keyword matching.
            </p>
          </div>

          {/* 3D WebGL Canvas Sphere Container */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
            <ThreeDAuthVisual />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
              ⚡ Powered by <strong style={{ color: 'var(--accent-cyan)' }}>all-MiniLM-L6-v2</strong> sentence embedding model.
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
              📊 Interactive Hiring & Salary dashboards using curated LinkedIn job postings dataset.
            </div>
          </div>
        </div>

        {/* Right Column: Auth Form Card */}
        <div>
          {/* Title Header for mobile */}
          <div className="mobile-only-header" style={{ textAlign:'center', marginBottom:'24px' }}>
            <h1 className="gradient-text-blue-cyan" style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.75rem', fontWeight:800, marginBottom:'6px' }}>ResuMatch AI</h1>
          </div>

          <div className="glass-card" style={{ padding:'32px' }}>
            {/* Tabs */}
            <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', borderRadius:'10px', padding:'4px', marginBottom:'28px' }}>
              {(['login','register'] as const).map(m => (
                <button key={m} onClick={() => { setMode(m); setError(''); }} style={{ flex:1, padding:'9px', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.875rem', transition:'all 0.25s', background: mode===m ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'transparent', color: mode===m ? 'white' : 'var(--text-secondary)' }}>
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {error && (
              <div style={{ display:'flex', alignItems:'center', gap:'8px', padding:'12px 16px', borderRadius:'10px', background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.3)', color:'#fb7185', marginBottom:'20px', fontSize:'0.875rem' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
              {mode === 'register' && (
                <div style={{ position:'relative' }}>
                  <User size={16} style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }} />
                  <input className="input-field" style={{ paddingLeft:'42px' }} type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
                </div>
              )}
              <div style={{ position:'relative' }}>
                <Mail size={16} style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }} />
                <input className="input-field" style={{ paddingLeft:'42px' }} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div style={{ position:'relative' }}>
                <Lock size={16} style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }} />
                <input className="input-field" style={{ paddingLeft:'42px', paddingRight:'42px' }} type={showPass ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position:'absolute', right:'14px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-secondary)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button type="submit" className="btn-primary" style={{ justifyContent:'center', padding:'13px', marginTop:'4px', position:'relative', overflow:'hidden' }} disabled={loading}>
                <span style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>
                  {loading ? (
                    <>
                      {/* Premium animated dots loader */}
                      <span style={{ display:'flex', gap:'5px', alignItems:'center' }}>
                        {[0,1,2].map(i => (
                          <span key={i} style={{
                            width:'7px', height:'7px', borderRadius:'50%',
                            background:'white', display:'inline-block',
                            animation:'dotPulse 1.2s ease-in-out infinite',
                            animationDelay: `${i * 0.2}s`
                          }} />
                        ))}
                      </span>
                      <span style={{ letterSpacing:'0.03em' }}>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                    </>
                  ) : (
                    mode === 'login' ? '→ Sign In' : '✦ Create Account'
                  )}
                </span>
              </button>
            </form>

            <p style={{ textAlign:'center', marginTop:'20px', fontSize:'0.8rem', color:'var(--text-secondary)' }}>
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button onClick={() => { setMode(mode==='login'?'register':'login'); setError(''); }} style={{ background:'none', border:'none', color:'var(--accent-blue)', cursor:'pointer', fontWeight:600 }}>
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
          
          <p style={{ textAlign:'center', marginTop:'16px', fontSize:'0.75rem', color:'var(--text-secondary)' }}>
            🚀 Register with any email to get started
          </p>
        </div>

      </div>
    </div>
  );
};

export default AuthPage;
