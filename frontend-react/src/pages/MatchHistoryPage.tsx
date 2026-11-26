import React, { useState, useEffect } from 'react';
import { History, CheckCircle2, XCircle, Calendar, FileText, Briefcase, RefreshCw } from 'lucide-react';
import api from '../api';

interface HistoryEntry {
  id: number; resumeName: string; jobTitle: string;
  score: number; matchedSkills: string; missingSkills: string; timestamp: string;
}

const getScoreColor = (s: number) => s >= 75 ? '#10b981' : s >= 50 ? '#6366f1' : s >= 30 ? '#f59e0b' : '#f43f5e';
const getScoreLabel = (s: number) => s >= 75 ? 'Excellent' : s >= 50 ? 'Good' : s >= 30 ? 'Partial' : 'Low';

const MatchHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true); setError('');
    try {
      const res = await api.get('/matcher/history');
      setHistory(res.data);
    } catch (e: any) {
      setError('Failed to load match history.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(); }, []);

  const formatDate = (ts: string) => {
    try { return new Date(ts).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }); }
    catch { return ts; }
  };

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:'16px' }}>
      <div className="spinner" />
      <p style={{ color:'var(--text-secondary)' }}>Loading your match history...</p>
    </div>
  );

  return (
    <div className="animate-fade-up">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'32px' }}>
        <div>
          <h1 className="section-title" style={{ background:'linear-gradient(135deg,#f59e0b,#f43f5e)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Match History</h1>
          <p className="section-subtitle">All your previous resume-JD analysis results</p>
        </div>
        <button className="btn-secondary" onClick={fetchHistory} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <div style={{ padding:'16px', borderRadius:'10px', background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.3)', color:'#fb7185', marginBottom:'16px' }}>{error}</div>}

      {history.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 20px' }}>
          <History size={48} color="var(--text-secondary)" style={{ margin:'0 auto 16px' }} />
          <h3 style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'8px' }}>No history yet</h3>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem' }}>Your resume-job matches will appear here after you use the Resume Matcher.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          {/* Summary row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'14px', marginBottom:'8px' }}>
            {[
              { label:'Total Matches', value: history.length, color:'#6366f1' },
              { label:'Avg Score', value: `${Math.round(history.reduce((s,h)=>s+h.score,0)/history.length)}%`, color:'#22d3ee' },
              { label:'Best Score', value: `${Math.max(...history.map(h=>h.score))}%`, color:'#10b981' },
              { label:'Lowest Score', value: `${Math.min(...history.map(h=>h.score))}%`, color:'#f59e0b' },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card" style={{ textAlign:'center' }}>
                <div style={{ fontSize:'1.5rem', fontWeight:800, color }}>{value}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginTop:'4px' }}>{label}</div>
              </div>
            ))}
          </div>

          {history.map((h) => {
            const color = getScoreColor(h.score);
            const matched = h.matchedSkills ? h.matchedSkills.split(', ').filter(Boolean) : [];
            const missing = h.missingSkills ? h.missingSkills.split(', ').filter(Boolean) : [];
            return (
              <div key={h.id} className="glass-card glass-card-hover" style={{ padding:'22px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'12px', marginBottom:'14px' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
                      <FileText size={15} color="var(--accent-blue)" />
                      <span style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-primary)' }}>{h.resumeName}</span>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
                      <Briefcase size={13} color="var(--text-secondary)" />
                      <span style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>{h.jobTitle}</span>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                      <Calendar size={12} color="var(--text-secondary)" />
                      <span style={{ fontSize:'0.7rem', color:'var(--text-secondary)' }}>{formatDate(h.timestamp)}</span>
                    </div>
                  </div>

                  {/* Score badge */}
                  <div style={{ textAlign:'center', flexShrink:0 }}>
                    <div style={{ width:'56px', height:'56px', borderRadius:'50%', background:`${color}15`, border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', marginBottom:'4px' }}>
                      <span style={{ fontSize:'1.1rem', fontWeight:800, color, lineHeight:1 }}>{h.score}%</span>
                    </div>
                    <span style={{ fontSize:'0.65rem', fontWeight:600, color }}>{getScoreLabel(h.score)}</span>
                  </div>
                </div>

                {/* Progress */}
                <div className="progress-bar" style={{ marginBottom:'14px' }}>
                  <div className="progress-fill" style={{ width:`${h.score}%`, background:`linear-gradient(90deg,${color},${color}88)` }} />
                </div>

                {/* Skills */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                  <div>
                    <p style={{ fontSize:'0.7rem', fontWeight:600, color:'#34d399', display:'flex', alignItems:'center', gap:'4px', marginBottom:'6px' }}><CheckCircle2 size={11}/> Matched ({matched.length})</p>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
                      {matched.slice(0,4).map((s,i) => <span key={i} className="skill-badge skill-badge-green" style={{ fontSize:'0.65rem' }}>{s}</span>)}
                      {matched.length > 4 && <span style={{ fontSize:'0.65rem', color:'var(--text-secondary)' }}>+{matched.length-4}</span>}
                    </div>
                  </div>
                  <div>
                    <p style={{ fontSize:'0.7rem', fontWeight:600, color:'#fb7185', display:'flex', alignItems:'center', gap:'4px', marginBottom:'6px' }}><XCircle size={11}/> Missing ({missing.length})</p>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:'4px' }}>
                      {missing.slice(0,4).map((s,i) => <span key={i} className="skill-badge skill-badge-rose" style={{ fontSize:'0.65rem' }}>{s}</span>)}
                      {missing.length > 4 && <span style={{ fontSize:'0.65rem', color:'var(--text-secondary)' }}>+{missing.length-4}</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MatchHistoryPage;
