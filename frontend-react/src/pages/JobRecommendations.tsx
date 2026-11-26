import React, { useState } from 'react';
import { Upload, Briefcase, MapPin, DollarSign, Star, ExternalLink, ChevronDown, X, Building2, Zap } from 'lucide-react';
import api from '../api';

interface Job {
  job_id: number; title: string; company_name: string;
  location: string; work_type: string; experience_level: string;
  min_salary: number; max_salary: number; description: string;
  job_url: string; match_score: number;
}

const getScoreColor = (s: number) => s >= 75 ? '#10b981' : s >= 50 ? '#6366f1' : s >= 30 ? '#f59e0b' : '#f43f5e';

const JobCard: React.FC<{ job: Job; rank: number; onExpand: () => void; expanded: boolean }> = ({ job, rank, onExpand, expanded }) => {
  const color = getScoreColor(job.match_score);
  const salMin = job.min_salary > 0 ? `$${Math.round(job.min_salary/1000)}K` : 'N/A';
  const salMax = job.max_salary > 0 ? `$${Math.round(job.max_salary/1000)}K` : 'N/A';

  return (
    <div className="glass-card glass-card-hover" style={{ padding:'22px', cursor:'pointer', transition:'all 0.3s' }} onClick={onExpand}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'12px' }}>
        {/* Left */}
        <div style={{ flex:1, overflow:'hidden' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px' }}>
            <div style={{ width:'34px', height:'34px', borderRadius:'8px', background:`${color}20`, border:`1px solid ${color}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.8rem', fontWeight:800, color, flexShrink:0 }}>#{rank}</div>
            <div style={{ overflow:'hidden' }}>
              <h3 style={{ fontSize:'0.95rem', fontWeight:700, color:'var(--text-primary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{job.title}</h3>
              <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:'4px' }}><Building2 size={11}/> {job.company_name}</p>
            </div>
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'8px', marginBottom:'10px' }}>
            <span style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'0.75rem', color:'var(--text-secondary)' }}><MapPin size={11}/>{job.location}</span>
            <span style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'0.75rem', color:'var(--text-secondary)' }}><Briefcase size={11}/>{job.work_type}</span>
            {job.min_salary > 0 && <span style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'0.75rem', color:'#10b981' }}><DollarSign size={11}/>{salMin} – {salMax}/yr</span>}
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
            <span className="skill-badge skill-badge-blue">{job.experience_level}</span>
          </div>
        </div>

        {/* Score circle */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', flexShrink:0 }}>
          <div style={{ width:'58px', height:'58px', borderRadius:'50%', background:`${color}15`, border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column' }}>
            <span style={{ fontSize:'1.1rem', fontWeight:800, color, lineHeight:1 }}>{job.match_score}%</span>
          </div>
          <span style={{ fontSize:'0.65rem', color:'var(--text-secondary)', fontWeight:500 }}>Match</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar" style={{ marginTop:'14px' }}>
        <div className="progress-fill" style={{ width:`${job.match_score}%`, background:`linear-gradient(90deg, ${color}, ${color}88)` }} />
      </div>

      {/* Expanded description */}
      {expanded && (
        <div style={{ marginTop:'16px', paddingTop:'16px', borderTop:'1px solid rgba(255,255,255,0.07)' }} onClick={e => e.stopPropagation()}>
          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.7, whiteSpace:'pre-line', maxHeight:'200px', overflowY:'auto' }}>{job.description}</p>
          <a href={job.job_url} target="_blank" rel="noreferrer" style={{ display:'inline-flex', alignItems:'center', gap:'6px', marginTop:'12px', color:'var(--accent-cyan)', fontSize:'0.8rem', fontWeight:600, textDecoration:'none' }}>
            <ExternalLink size={13} /> View on LinkedIn
          </a>
        </div>
      )}
      <div style={{ textAlign:'center', marginTop:'8px' }}>
        <ChevronDown size={14} color="var(--text-secondary)" style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition:'transform 0.3s' }} />
      </div>
    </div>
  );
};

const JobRecommendations: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [topN, setTopN] = useState(5);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleGet = async () => {
    if (inputMode === 'file' && !file) { setError('Please upload your resume.'); return; }
    if (inputMode === 'text' && !resumeText.trim()) { setError('Please paste your resume text.'); return; }
    setLoading(true); setError(''); setJobs([]);

    try {
      const formData = new FormData();
      if (inputMode === 'file' && file) formData.append('file', file);
      else formData.append('resume_text', resumeText);
      formData.append('top_n', String(topN));
      const res = await api.post('/matcher/recommendations', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setJobs(res.data);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to get recommendations. Ensure both services are running.');
    } finally { setLoading(false); }
  };

  return (
    <div className="animate-fade-up">
      <h1 className="section-title gradient-text-cyan-green">Job Recommendations</h1>
      <p className="section-subtitle">Upload your resume and discover the top matching jobs using content-based embedding similarity with all-MiniLM-L6-v2</p>

      <div style={{ display:'grid', gridTemplateColumns: jobs.length ? '360px 1fr' : '1fr', gap:'24px' }}>
        {/* Input */}
        <div>
          <div className="glass-card" style={{ padding:'24px', marginBottom:'16px' }}>
            <h3 style={{ fontSize:'0.9rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'16px' }}>Your Resume</h3>
            <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', borderRadius:'8px', padding:'3px', marginBottom:'16px' }}>
              {(['file','text'] as const).map(m => (
                <button key={m} onClick={() => setInputMode(m)} style={{ flex:1, padding:'7px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'0.8rem', fontWeight:600, transition:'all 0.2s', background: inputMode===m ? 'rgba(99,102,241,0.3)' : 'transparent', color: inputMode===m ? 'white' : 'var(--text-secondary)' }}>
                  {m === 'file' ? '📎 Upload' : '✏️ Paste'}
                </button>
              ))}
            </div>

            {inputMode === 'file' ? (
              <div className="drop-zone" onClick={() => fileRef.current?.click()} style={{ padding:'24px' }}>
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" style={{ display:'none' }} onChange={e => { const f = e.target.files?.[0]; if(f) setFile(f); }} />
                {file ? (
                  <div style={{ display:'flex', alignItems:'center', gap:'8px', justifyContent:'center' }}>
                    <Star size={16} color="#10b981" />
                    <span style={{ fontSize:'0.8rem', fontWeight:600 }}>{file.name}</span>
                    <button onClick={e => { e.stopPropagation(); setFile(null); }} style={{ background:'none', border:'none', color:'#fb7185', cursor:'pointer' }}><X size={13}/></button>
                  </div>
                ) : (
                  <div style={{ textAlign:'center' }}>
                    <Upload size={24} color="var(--accent-blue)" style={{ margin:'0 auto 8px' }} />
                    <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>Click to upload PDF/DOCX</p>
                  </div>
                )}
              </div>
            ) : (
              <textarea className="input-field" rows={7} placeholder="Paste resume text..." value={resumeText} onChange={e => setResumeText(e.target.value)} style={{ resize:'vertical' }} />
            )}

            <div style={{ marginTop:'16px' }}>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'var(--text-secondary)', marginBottom:'8px' }}>Number of Recommendations: <span style={{ color:'var(--accent-cyan)' }}>{topN}</span></label>
              <input type="range" min={3} max={10} value={topN} onChange={e => setTopN(Number(e.target.value))} style={{ width:'100%', accentColor:'var(--accent-blue)' }} />
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.7rem', color:'var(--text-secondary)', marginTop:'2px' }}><span>3</span><span>10</span></div>
            </div>
          </div>

          {error && <div style={{ padding:'12px 16px', borderRadius:'10px', background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.3)', color:'#fb7185', fontSize:'0.8rem', marginBottom:'12px' }}>{error}</div>}

          <button className="btn-primary" onClick={handleGet} disabled={loading} style={{ width:'100%', padding:'14px', justifyContent:'center' }}>
            <span style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', gap:'8px' }}>
              {loading ? (<><div style={{ width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />Finding matches...</>) : (<><Zap size={16}/>Get Recommendations</>)}
            </span>
          </button>
        </div>

        {/* Results */}
        {jobs.length > 0 && (
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }} className="animate-fade-in">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
              <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)' }}>Top {jobs.length} Matching Jobs</h3>
              <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>Sorted by semantic similarity</span>
            </div>
            {jobs.map((job, i) => (
              <JobCard key={job.job_id} job={job} rank={i+1}
                expanded={expandedIdx === i}
                onExpand={() => setExpandedIdx(expandedIdx === i ? null : i)} />
            ))}
          </div>
        )}

        {!jobs.length && !loading && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'60px 20px', textAlign:'center' }}>
            <div style={{ fontSize:'4rem', marginBottom:'16px' }}>🔍</div>
            <h3 style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'8px' }}>No recommendations yet</h3>
            <p style={{ fontSize:'0.875rem', color:'var(--text-secondary)' }}>Upload your resume to discover jobs tailored to your profile</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobRecommendations;
