import { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from './store/slices/uiSlice.js';
import HomePage from './pages/HomePage.jsx';
import RidersPage from './pages/RidersPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import LogoutPage from './pages/LogoutPage.jsx';
import Toast from './components/common/Toast.jsx';
import { FiHome, FiUsers, FiUser, FiLogOut, FiSun, FiMoon } from 'react-icons/fi';
import { MdOutlineLocalShipping } from 'react-icons/md';

const NAV = [
  { path: '/', icon: FiHome, label: 'Dashboard' },
  { path: '/riders', icon: FiUsers, label: 'Riders' },
  { path: '/profile', icon: FiUser, label: 'Profile' },
  { path: '/logout', icon: FiLogOut, label: 'Logout' },
];

const s = {
  sidebar: { display: 'flex', flexDirection: 'column', height: '100%' },
  brandWrap: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '28px 24px 32px',
    borderBottom: '1px solid rgba(255,180,80,0.07)',
  },
  brandIcon: {
    width: 42, height: 42, borderRadius: 13,
    background: 'linear-gradient(135deg,rgba(240,160,48,0.35),rgba(232,106,26,0.22))',
    border: '1px solid rgba(240,160,48,0.25)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--amber-light)', flexShrink: 0,
  },
  brandName: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 },
  brandSub: { fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginTop: 2 },
  nav: { flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 },
  navItem: (active) => ({
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '11px 16px', borderRadius: 12, cursor: 'pointer',
    background: active ? 'rgba(240,160,48,0.14)' : 'transparent',
    border: active ? '1px solid rgba(240,160,48,0.2)' : '1px solid transparent',
    color: active ? 'var(--amber-light)' : 'var(--text-muted)',
    fontSize: 13, fontWeight: active ? 700 : 500,
    transition: 'all 0.18s',
    textDecoration: 'none',
  }),
  navLabel: { fontSize: 13, letterSpacing: 0.2 },
  navDot: {
    width: 6, height: 6, borderRadius: '50%',
    background: 'var(--amber-light)', marginLeft: 'auto',
  },
  sidebarBottom: {
    padding: '16px 12px 24px',
    borderTop: '1px solid rgba(255,180,80,0.07)',
  },
  themeBtn: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 16px', borderRadius: 12, cursor: 'pointer', width: '100%',
    background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
    color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500,
    transition: 'all 0.18s',
  },
  activeIndicator: {
    width: 3, height: '60%', borderRadius: 2,
    background: 'var(--amber-light)',
    position: 'absolute', left: 0, top: '20%',
  },
};

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useSelector(s => s.ui.theme);

  return (
    <div className="sidebar">
      <div style={s.sidebar}>
        {/* Brand */}
        <div style={s.brandWrap}>
          <div style={s.brandIcon}>
            <MdOutlineLocalShipping size={22} />
          </div>
          <div>
            <div style={s.brandName} className="brand-name">DeliveryFlow</div>
            <div style={s.brandSub} className="brand-sub">Admin Panel</div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={s.nav}>
          {NAV.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <div
                key={path}
                style={{ ...s.navItem(active), position: 'relative' }}
                onClick={() => navigate(path)}
              >
                {active && <div style={s.activeIndicator} />}
                <Icon size={18} />
                <span style={s.navLabel} className="nav-label">{label}</span>
                {active && <div style={s.navDot} />}
              </div>
            );
          })}
        </nav>

        {/* Bottom theme toggle */}
        <div style={s.sidebarBottom}>
          <button style={s.themeBtn} onClick={() => dispatch(toggleTheme())}>
            {theme === 'dark' ? <FiSun size={15} /> : <FiMoon size={15} />}
            <span className="nav-label">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const theme = useSelector(s => s.ui.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/riders" element={<RidersPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/logout" element={<LogoutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Toast />
    </div>
  );
}
