import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { closeModal } from '../../store/slices/uiSlice.js';
import { gsap } from 'gsap';
import { FiX } from 'react-icons/fi';

export default function Modal({ title, children }) {
  const dispatch = useDispatch();
  const ref = useRef();

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { y: 30, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.4)' });
    }
  }, []);

  const handleClose = () => {
    gsap.to(ref.current, { y: 20, opacity: 0, scale: 0.96, duration: 0.2, onComplete: () => dispatch(closeModal()) });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={e => e.target === e.currentTarget && handleClose()}>
      <div ref={ref} style={{ width: 440, background: 'linear-gradient(160deg,rgba(50,25,4,0.99) 0%,rgba(15,8,2,0.99) 100%)', border: '1px solid rgba(255,180,80,0.18)', borderRadius: 20, padding: '24px 28px', boxShadow: '0 32px 80px rgba(0,0,0,0.8)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>
          <button onClick={handleClose} style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <FiX size={15} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
