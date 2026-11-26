import React, { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle2, XCircle, Zap, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import api from '../api';
import ThreeDVectorSpace from '../components/ThreeDVectorSpace';

interface MatchResult {
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  skills_found: string[];
}

const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#6366f1' : score >= 30 ? '#f59e0b' : '#f43f5e';
  const label = score >= 75 ? 'Excellent Match' : score >= 50 ? 'Good Match' : score >= 30 ? 'Partial Match' : 'Low Match';

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'12px' }}>
      <div style={{ position:'relative', width:'140px', height:'140px' }}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          <circle cx="70" cy="70" r={radius} fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transform:'rotate(-90deg)', transformOrigin:'50% 50%', transition:'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1), stroke 0.5s' }} />
          <circle cx="70" cy="70" r="40" fill="rgba(13,18,36,0.8)" />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          {/* Centering the score label */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '140px' }}>
            <span style={{ fontSize:'2rem', fontWeight:800, color, lineHeight:1, fontFamily:"'Space Grotesk',sans-serif" }}>{score}%</span>
          </div>
        </div>
      </div>
      <span style={{ fontSize:'0.875rem', fontWeight:700, color, textAlign:'center' }}>{label}</span>
    </div>
  );
};

const ResumeMatcher: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [showAllMatched, setShowAllMatched] = useState(false);
  const [showAllMissing, setShowAllMissing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && (f.type === 'application/pdf' || f.name.endsWith('.docx') || f.type === 'text/plain')) {
      setFile(f); setError('');
    } else { setError('Please upload a PDF, DOCX, or TXT file.'); }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setError(''); }
  };

  const handleMatch = async () => {
    if (!jobDesc.trim()) { setError('Please enter a job description.'); return; }
    if (inputMode === 'file' && !file) { setError('Please upload your resume file.'); return; }
    if (inputMode === 'text' && !resumeText.trim()) { setError('Please paste your resume text.'); return; }

    setLoading(true); setError(''); setResult(null);
    try {
      const formData = new FormData();
      if (inputMode === 'file' && file) formData.append('file', file);
      else formData.append('resume_text', resumeText);
      formData.append('job_description', jobDesc);
      formData.append('job_title', jobTitle || 'Custom Job');

      const res = await api.post('/matcher/match', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Matching failed. Ensure both the Spring Boot and Python services are running.');
    } finally { setLoading(false); }
  };

  const matched = result?.matched_skills || [];
  const missing = result?.missing_skills || [];
  const allSkills = result?.skills_found || [];

  return (
    <div className="animate-fade-up">
      <h1 className="section-title gradient-text-violet-blue">Resume Matcher</h1>
      <p className="section-subtitle">Upload your resume, paste a job description, and get an AI-powered semantic match score using MiniLM embeddings</p>

      <div style={{ display:'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap:'24px' }}>
        {/* Input Panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          {/* Resume Input */}
          <div className="glass-card" style={{ padding:'24px' }}>
            <h3 style={{ fontSize:'0.9rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'16px', display:'flex', alignItems:'center', gap:'8px' }}>
              <FileText size={16} color="var(--accent-blue)" /> Your Resume
            </h3>
            {/* Mode toggle */}
            <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', borderRadius:'8px', padding:'3px', marginBottom:'16px' }}>
              {(['file','text'] as const).map(m => (
                <button key={m} onClick={() => setInputMode(m)} style={{ flex:1, padding:'7px', borderRadius:'6px', border:'none', cursor:'pointer', fontSize:'0.8rem', fontWeight:600, transition:'all 0.2s', background: inputMode===m ? 'rgba(99,102,241,0.3)' : 'transparent', color: inputMode===m ? 'white' : 'var(--text-secondary)' }}>
                  {m === 'file' ? '📎 Upload File' : '✏️ Paste Text'}
                </button>
              ))}
            </div>

            {inputMode === 'file' ? (
              <div
                className={`drop-zone ${dragging ? 'dragging' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" style={{ display:'none' }} onChange={handleFileChange} />
                {file ? (
                  <div>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', marginBottom:'8px' }}>
                      <CheckCircle2 size={24} color="#10b981" />
                      <span style={{ fontWeight:600, color:'var(--text-primary)' }}>{file.name}</span>
                    </div>
                    <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>{(file.size / 1024).toFixed(1)} KB · Click to change</p>
                    <button onClick={e => { e.stopPropagation(); setFile(null); }} style={{ background:'none', border:'none', color:'#fb7185', cursor:'pointer', marginTop:'8px', fontSize:'0.75rem', display:'flex', alignItems:'center', gap:'4px', margin:'8px auto 0' }}>
                      <X size={12} /> Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload size={32} color="var(--accent-blue)" style={{ margin:'0 auto 12px' }} />
                    <p style={{ fontWeight:600, color:'var(--text-primary)', marginBottom:'4px' }}>Drop resume here or click to browse</p>
                    <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>Supports PDF, DOCX, TXT</p>
                  </div>
                )}
              </div>
            ) : (
              <textarea className="input-field" rows={8} placeholder="Paste your resume text here..." value={resumeText} onChange={e => setResumeText(e.target.value)} style={{ resize:'vertical' }} />
            )}
          </div>

          {/* Job Description */}
          <div className="glass-card" style={{ padding:'24px' }}>
            <h3 style={{ fontSize:'0.9rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'16px', display:'flex', alignItems:'center', gap:'8px' }}>
              <Zap size={16} color="var(--accent-cyan)" /> Job Description
            </h3>
            <input className="input-field" type="text" placeholder="Job Title (optional, e.g. 'Senior Backend Engineer')" value={jobTitle} onChange={e => setJobTitle(e.target.value)} style={{ marginBottom:'12px' }} />
            <textarea className="input-field" rows={8} placeholder="Paste the full job description here..." value={jobDesc} onChange={e => setJobDesc(e.target.value)} style={{ resize:'vertical' }} />
          </div>

          {error && (
            <div style={{ display:'flex', alignItems:'center', gap:'8px', padding:'12px 16px', borderRadius:'10px', background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.3)', color:'#fb7185', fontSize:'0.875rem' }}>
              <AlertTriangle size={16} /> {error}
            </div>
          )}

          <button className="btn-primary" onClick={handleMatch} disabled={loading} style={{ padding:'14px', justifyContent:'center', fontSize:'1rem' }}>
            <span style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', gap:'8px' }}>
              {loading ? (
                <>
                  <span style={{ display:'flex', gap:'5px', alignItems:'center' }}>
                    {[0,1,2].map(i => <span key={i} style={{ width:'7px', height:'7px', borderRadius:'50%', background:'white', display:'inline-block', animation:'dotPulse 1.2s ease-in-out infinite', animationDelay:`${i*0.2}s` }} />)}
                  </span>
                  Analyzing with MiniLM...
                </>
              ) : (<><Zap size={18} /> Analyze Match</>)}
            </span>
          </button>
        </div>

        {/* Results Panel */}
        {result && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }} className="animate-fade-in">
            {/* Split layout: Score gauge and 3D Vector Space */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '20px' }}>
              {/* Score Card */}
              <div className="glass-card animate-pulse-glow" style={{ padding:'20px 10px', textAlign:'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border:'1px solid rgba(99,102,241,0.3)' }}>
                <p style={{ fontSize:'0.65rem', fontWeight:600, letterSpacing:'0.04em', textTransform:'uppercase', color:'var(--text-secondary)', marginBottom:'10px' }}>Match Score</p>
                <ScoreGauge score={result.match_score} />
              </div>

              {/* 3D Semantic Space Vector Graph */}
              <div className="glass-card" style={{ padding:'16px', height: '240px', border: '1px solid rgba(99,102,241,0.2)' }}>
                <ThreeDVectorSpace score={result.match_score} />
              </div>
            </div>

            {/* Explainer tag */}
            <div style={{ padding:'10px 14px', borderRadius:'10px', background:'rgba(99,102,241,0.08)', border:'1px solid rgba(99,102,241,0.2)', fontSize:'0.72rem', color:'var(--text-secondary)' }}>
              🧠 <strong style={{ color:'var(--accent-cyan)' }}>AI Semantic Matching:</strong> The 3D Vector Space visualizes your resume embedding relative to the target job description embedding. Drag to rotate the 3D space and inspect spatial closeness!
            </div>

            {/* Skills Found in Resume */}
            <div className="glass-card" style={{ padding:'24px' }}>
              <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'12px' }}>✅ Skills Found in Resume ({allSkills.length})</h3>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
                {allSkills.map((s,i) => <span key={i} className="skill-badge skill-badge-blue">{s}</span>)}
              </div>
            </div>

            {/* Matched Skills */}
            <div className="glass-card" style={{ padding:'24px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
                <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'#34d399', display:'flex', alignItems:'center', gap:'6px' }}><CheckCircle2 size={15} /> Matched Skills ({matched.length})</h3>
                {matched.length > 6 && <button onClick={() => setShowAllMatched(!showAllMatched)} style={{ background:'none', border:'none', color:'var(--accent-blue)', cursor:'pointer', fontSize:'0.75rem', display:'flex', alignItems:'center', gap:'4px' }}>{showAllMatched ? <ChevronUp size={12} /> : <ChevronDown size={12} />}{showAllMatched ? 'Show less' : 'Show all'}</button>}
              </div>
              {matched.length === 0 ? <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>No keyword skill matches found (the semantic score is based on full-text similarity).</p> : (
                <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
                  {(showAllMatched ? matched : matched.slice(0,8)).map((s,i) => <span key={i} className="skill-badge skill-badge-green"><CheckCircle2 size={11} />{s}</span>)}
                  {!showAllMatched && matched.length > 8 && <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)', alignSelf:'center' }}>+{matched.length-8} more</span>}
                </div>
              )}
            </div>

            {/* Missing Skills */}
            <div className="glass-card" style={{ padding:'24px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
                <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'#fb7185', display:'flex', alignItems:'center', gap:'6px' }}><XCircle size={15} /> Missing Skills ({missing.length})</h3>
                {missing.length > 6 && <button onClick={() => setShowAllMissing(!showAllMissing)} style={{ background:'none', border:'none', color:'var(--accent-blue)', cursor:'pointer', fontSize:'0.75rem', display:'flex', alignItems:'center', gap:'4px' }}>{showAllMissing ? <ChevronUp size={12} /> : <ChevronDown size={12} />}{showAllMissing ? 'Show less' : 'Show all'}</button>}
              </div>
              {missing.length === 0 ? <p style={{ color:'#34d399', fontSize:'0.8rem' }}>🎉 Your resume covers all identified skills!</p> : (
                <>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'6px', marginBottom:'12px' }}>
                    {(showAllMissing ? missing : missing.slice(0,8)).map((s,i) => <span key={i} className="skill-badge skill-badge-rose"><XCircle size={11} />{s}</span>)}
                    {!showAllMissing && missing.length > 8 && <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)', alignSelf:'center' }}>+{missing.length-8} more</span>}
                  </div>
                  <div style={{ padding:'10px 14px', borderRadius:'8px', background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.2)', fontSize:'0.75rem', color:'var(--text-secondary)' }}>
                    💡 <strong style={{ color:'var(--accent-violet)' }}>Tip:</strong> Consider adding these skills to your resume or upskilling to improve your match score.
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeMatcher;
