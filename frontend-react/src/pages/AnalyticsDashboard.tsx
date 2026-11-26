import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Briefcase, Building2, RefreshCw, Award } from 'lucide-react';
import api from '../api';

const COLORS = ['#6366f1','#22d3ee','#a855f7','#10b981','#f59e0b','#f43f5e','#06b6d4','#8b5cf6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background:'rgba(13,18,36,0.95)', border:'1px solid rgba(99,102,241,0.3)', borderRadius:'10px', padding:'12px 16px', backdropFilter:'blur(20px)' }}>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.75rem', marginBottom:'4px' }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color, fontWeight:600, fontSize:'0.875rem' }}>{p.name}: <span style={{ color:'white' }}>{typeof p.value === 'number' && p.value > 1000 ? `$${p.value.toLocaleString()}` : p.value}</span></p>
        ))}
      </div>
    );
  }
  return null;
};

const AnalyticsDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true); setError('');
    try {
      const res = await api.get('/matcher/analytics');
      setData(res.data);
    } catch (e: any) {
      setError('Failed to load analytics. Make sure the Python ML service is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:'20px' }}>
      <div style={{ display:'flex', gap:'8px' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width:'12px', height:'12px', borderRadius:'50%', background:'var(--accent-blue)', animation:'dotPulse 1.2s ease-in-out infinite', animationDelay:`${i*0.2}s` }} />
        ))}
      </div>
      <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', letterSpacing:'0.05em' }}>Loading market intelligence...</p>
    </div>
  );

  if (error) return (
    <div style={{ textAlign:'center', padding:'60px 20px' }}>
      <div style={{ fontSize:'3rem', marginBottom:'16px' }}>⚡</div>
      <p style={{ color:'#fb7185', marginBottom:'16px' }}>{error}</p>
      <button className="btn-primary" onClick={fetchAnalytics}><span>Retry</span></button>
    </div>
  );

  const salaryData = (data?.salary_distribution || []).map((s: any) => ({
    level: s.formatted_experience_level?.replace(' level','') || s.formatted_experience_level,
    avgMin: Math.round(s.avg_min_salary / 1000),
    avgMax: Math.round(s.avg_max_salary / 1000),
    median: Math.round(s.med_salary / 1000),
  }));

  const topSkills = (data?.top_skills || []).slice(0,10);
  const trends = (data?.hiring_trends || []).slice(-18);
  const industries = (data?.industry_distribution || []);
  const topCompanies = (data?.top_companies || []).slice(0,6);

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'32px' }}>
        <div>
          <h1 className="section-title gradient-text-blue-cyan">Job Market Analytics</h1>
          <p className="section-subtitle">Real-time intelligence from 500+ LinkedIn job postings (2023–2024)</p>
        </div>
        <button className="btn-secondary" onClick={fetchAnalytics} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Summary stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px', marginBottom:'28px' }}>
        {[
          { icon: Briefcase, label: 'Job Postings', value: '500+', color:'#6366f1', bg:'rgba(99,102,241,0.1)' },
          { icon: Building2, label: 'Companies', value: '100', color:'#22d3ee', bg:'rgba(34,211,238,0.1)' },
          { icon: Award, label: 'Unique Skills', value: topSkills.length + '+', color:'#a855f7', bg:'rgba(168,85,247,0.1)' },
          { icon: TrendingUp, label: 'Industries', value: industries.length, color:'#10b981', bg:'rgba(16,185,129,0.1)' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card" style={{ display:'flex', alignItems:'center', gap:'16px' }}>
            <div style={{ width:'46px', height:'46px', borderRadius:'12px', background:bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <div style={{ fontSize:'1.5rem', fontWeight:800, color:'white' }}>{value}</div>
              <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'20px' }}>
        {/* Top Skills Bar Chart */}
        <div className="glass-card" style={{ padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>🔥 Most In-Demand Skills</h3>
          <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'20px' }}>By frequency in job postings</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topSkills} layout="vertical" margin={{ left:10, right:20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" tick={{ fill:'#94a3b8', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="skill" tick={{ fill:'#94a3b8', fontSize:11 }} width={80} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Job Postings" radius={[0,6,6,0]}>
                {topSkills.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Hiring Trends Line Chart */}
        <div className="glass-card" style={{ padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>📈 Hiring Trends Over Time</h3>
          <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'20px' }}>Monthly job posting volume (2023–2024)</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trends} margin={{ right:16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="month" tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="postings_count" name="Postings" stroke="#6366f1" strokeWidth={2.5} dot={{ fill:'#6366f1', r:4, strokeWidth:2, stroke:'#0d1224' }} activeDot={{ r:6, fill:'#22d3ee' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Salary Distribution */}
        <div className="glass-card" style={{ padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>💰 Salary by Experience Level</h3>
          <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'20px' }}>Avg salary range (in $K/year)</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={salaryData} margin={{ right:16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="level" tick={{ fill:'#94a3b8', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:11 }} axisLine={false} tickLine={false} unit="K" />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:'0.75rem', color:'#94a3b8' }} />
              <Bar dataKey="avgMin" name="Min Salary" fill="rgba(99,102,241,0.6)" radius={[4,4,0,0]} />
              <Bar dataKey="median" name="Median" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="avgMax" name="Max Salary" fill="#a855f7" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Industry Pie Chart */}
        <div className="glass-card" style={{ padding:'24px' }}>
          <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>🏭 Industry Distribution</h3>
          <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'20px' }}>Job postings by industry sector</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={industries} dataKey="postings_count" nameKey="industry_name" cx="45%" cy="50%" outerRadius={90} innerRadius={40} paddingAngle={3}>
                {industries.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:'0.72rem', color:'#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Companies */}
      <div className="glass-card" style={{ padding:'24px' }}>
        <h3 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>🏢 Top Hiring Companies</h3>
        <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'20px' }}>Companies with the most active job postings</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:'12px' }}>
          {topCompanies.map((c: any, i: number) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'14px 16px', borderRadius:'10px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ width:'36px', height:'36px', borderRadius:'8px', background:`${COLORS[i%COLORS.length]}22`, border:`1px solid ${COLORS[i%COLORS.length]}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.875rem', fontWeight:700, color:COLORS[i%COLORS.length], flexShrink:0 }}>
                {i+1}
              </div>
              <div style={{ overflow:'hidden' }}>
                <div style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-primary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{c.name}</div>
                <div style={{ fontSize:'0.7rem', color:'var(--text-secondary)' }}>{c.city}, {c.state} · {c.postings_count} jobs</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
