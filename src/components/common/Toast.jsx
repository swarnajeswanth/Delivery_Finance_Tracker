import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearToast } from '../../store/slices/uiSlice.js';
import { FiCheck, FiX, FiAlertCircle } from 'react-icons/fi';
import { gsap } from 'gsap';

export default function Toast() {
  const toast = useSelector(s => s.ui.toast);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toast) return;
    const el = document.getElementById('web-toast');
    if (el) gsap.fromTo(el, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'back.out(1.5)' });
    const t = setTimeout(() => dispatch(clearToast()), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  const colors = { success: 'var(--green-acc)', error: 'var(--red-acc)', info: 'var(--amber-light)' };
  const icons = { success: FiCheck, error: FiX, info: FiAlertCircle };
  const Icon = icons[toast.type] || FiAlertCircle;
  const color = colors[toast.type] || 'var(--amber-light)';

  return (
    <div id="web-toast" style={{ position: 'fixed', top: 24, right: 24, zIndex: 999, background: 'rgba(15,8,2,0.97)', border: `1px solid ${color}40`, borderRadius: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: `0 12px 40px rgba(0,0,0,0.6), 0 0 0 1px ${color}15`, minWidth: 260 }}>
      <div style={{ width: 30, height: 30, borderRadius: 9, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={14} color={color} />
      </div>
      <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{toast.message}</span>
    </div>
  );
}
