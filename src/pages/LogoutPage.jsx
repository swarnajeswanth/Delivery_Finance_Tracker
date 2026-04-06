import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setActivePage } from '../store/slices/uiSlice.js';
import { gsap } from 'gsap';
import { FiLogOut, FiArrowLeft, FiShield } from 'react-icons/fi';

export default function LogoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [confirmed, setConfirmed] = useState(false);
  const ref = useRef();

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' });
    }
  }, []);

  const handleLogout = () => {
    setConfirmed(true);
    gsap.to(ref.current, {
      scale: 0.9, opacity: 0, y: -20, duration: 0.3,
      onComplete: () => {
        // In a real app: clear auth tokens, session data, etc.
        // For now just go back home
        dispatch(setActivePage('home'));
        navigate('/');
      },
    });
  };

  const s = {
    page: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '24px 28px' },
    iconWrap: {
      width: 90, height: 90, borderRadius: 28,
      background: 'linear-gradient(135deg,rgba(224,64,64,0.2),rgba(232,106,26,0.12))',
      border: '1px solid rgba(224,64,64,0.25)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      marginBottom: 24, color: 'var(--red-acc)',
    },
    title: { fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', marginBottom: 10 },
    sub: { fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', lineHeight: 1.5, marginBottom: 32 },
    confirmBtn: {
      width: '100%', padding: '14px',
      background: 'linear-gradient(135deg,rgba(224,64,64,0.25),rgba(224,64,64,0.15))',
      border: '1px solid rgba(224,64,64,0.3)',
      borderRadius: 14, color: 'var(--red-acc)', fontSize: 15, fontWeight: 700,
      cursor: 'pointer', fontFamily: 'inherit', marginBottom: 10,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    },
    cancelBtn: {
      width: '100%', padding: '13px',
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid var(--border)',
      borderRadius: 14, color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600,
      cursor: 'pointer', fontFamily: 'inherit',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    },
    securityNote: {
      display: 'flex', alignItems: 'center', gap: 6,
      marginTop: 20, fontSize: 11, color: 'var(--text-muted)',
    },
  };

  return (
    <div style={s.page}>
      <div ref={ref} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={s.iconWrap}>
          <FiLogOut size={36} />
        </div>
        <div style={s.title}>{confirmed ? 'Logging out...' : 'Log Out?'}</div>
        <div style={s.sub}>
          {confirmed
            ? 'Clearing session data...'
            : 'You\'ll need to log back in to access the admin panel. All unsaved entries may be lost.'}
        </div>
        {!confirmed && (
          <>
            <button style={s.confirmBtn} onClick={handleLogout}>
              <FiLogOut size={16} /> Confirm Logout
            </button>
            <button style={s.cancelBtn} onClick={() => { dispatch(setActivePage('home')); navigate('/'); }}>
              <FiArrowLeft size={15} /> Go Back
            </button>
          </>
        )}
        <div style={s.securityNote}>
          <FiShield size={12} />
          <span>Session data is cleared on logout</span>
        </div>
      </div>
    </div>
  );
}
