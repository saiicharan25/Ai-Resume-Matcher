import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, BarChart3, FileSearch, Briefcase, History, LogOut } from 'lucide-react';
import Interactive3DNetwork from '../components/Interactive3DNetwork';

const navItems = [
  { icon: BarChart3, label: 'Market Analytics', to: '/dashboard' },
  { icon: FileSearch, label: 'Resume Matcher', to: '/matcher' },
  { icon: Briefcase, label: 'Job Recommendations', to: '/recommendations' },
  { icon: History, label: 'Match History', to: '/history' },
];

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display:'flex', minHeight:'100vh', position: 'relative', overflowX: 'hidden' }}>
      {/* Persistent 3D Interactive Network Background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <Interactive3DNetwork />
      </div>

      {/* Sidebar */}
      <aside className="sidebar" style={{ zIndex: 50 }}>
        {/* Logo */}
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid var(--border-color)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ width:'38px', height:'38px', borderRadius:'10px', background:'linear-gradient(135deg,#6366f1,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 4px 16px rgba(99,102,241,0.4)' }}>
              <Brain size={20} color="white" />
            </div>
            <div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1rem', color:'var(--text-primary)', lineHeight:'1.2' }}>ResuMatch</div>
              <div style={{ fontSize:'0.65rem', color:'var(--accent-cyan)', fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase' }}>AI Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'16px 12px', display:'flex', flexDirection:'column', gap:'4px' }}>
          <div style={{ fontSize:'0.65rem', fontWeight:700, letterSpacing:'0.1em', color:'var(--text-secondary)', textTransform:'uppercase', padding:'8px 8px 4px' }}>Navigation</div>
          {navItems.map(({ icon: Icon, label, to }) => (
            <NavLink key={to} to={to} end={to==='/dashboard'} className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding:'16px 12px', borderTop:'1px solid var(--border-color)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px 12px', borderRadius:'10px', background:'rgba(255,255,255,0.04)', marginBottom:'8px' }}>
            <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.875rem', fontWeight:700, color:'white', flexShrink:0 }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ overflow:'hidden' }}>
              <div style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-primary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--text-secondary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="sidebar-item" style={{ width:'100%', border:'none', background:'none', justifyContent:'flex-start' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content" style={{ flex:1, zIndex: 10, background: 'transparent', position: 'relative' }}>
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
