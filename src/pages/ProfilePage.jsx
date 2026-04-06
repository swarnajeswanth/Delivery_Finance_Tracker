import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../store/slices/uiSlice.js';
import { updateOutletInfo } from '../store/slices/outletSlice.js';
import { useState } from 'react';
import { gsap } from 'gsap';
import { FiSun, FiMoon, FiEdit2, FiCheck, FiInfo } from 'react-icons/fi';
import { MdOutlineLocalShipping } from 'react-icons/md';

const s = {
  page: { padding: '16px 20px 24px' },
  header: { textAlign: 'center', paddingBottom: 20, borderBottom: '1px solid var(--border)', marginBottom: 20 },
  avatarWrap: {
    width: 72, height: 72, borderRadius: 22,
    background: 'linear-gradient(135deg,rgba(240,160,48,0.3),rgba(232,106,26,0.2))',
    border: '2px solid rgba(240,160,48,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 12px', fontSize: 28, color: 'var(--amber-light)',
  },
  name: { fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' },
  role: { fontSize: 12, color: 'var(--text-muted)', marginTop: 4 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 10, letterSpacing: 1.5, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10, fontWeight: 700 },
  card: { background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' },
  row: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '13px 16px', borderBottom: '1px solid var(--border)',
  },
  rowLast: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px' },
  rowLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  icon: { width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber-light)' },
  label: { fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' },
  sub: { fontSize: 10, color: 'var(--text-muted)', marginTop: 2 },
  toggle: (on) => ({
    width: 44, height: 24, borderRadius: 12, position: 'relative', cursor: 'pointer',
    background: on ? 'rgba(46,201,154,0.3)' : 'rgba(255,255,255,0.08)',
    border: `1px solid ${on ? 'rgba(46,201,154,0.4)' : 'var(--border)'}`,
    transition: 'all 0.25s',
  }),
  toggleKnob: (on) => ({
    position: 'absolute', top: 2, left: on ? 21 : 2,
    width: 18, height: 18, borderRadius: '50%',
    background: on ? 'var(--green-acc)' : 'var(--text-muted)',
    transition: 'left 0.25s', boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
  }),
  inp: { background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border)', borderRadius: 9, padding: '5px 10px', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 160, fontFamily: 'inherit' },
  saveBtn: { padding: '5px 12px', borderRadius: 9, background: 'rgba(46,201,154,0.15)', border: '1px solid rgba(46,201,154,0.25)', color: 'var(--green-acc)', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  version: { textAlign: 'center', fontSize: 10, color: 'var(--text-muted)', marginTop: 20, letterSpacing: 1 },
};

function Toggle({ on, onToggle }) {
  return (
    <div style={s.toggle(on)} onClick={onToggle}>
      <div style={s.toggleKnob(on)} />
    </div>
  );
}

export default function ProfilePage() {
  const dispatch = useDispatch();
  const theme = useSelector(s => s.ui.theme);
  const { outletName, adminName } = useSelector(s => s.outlet);
  const [editName, setEditName] = useState(adminName);
  const [editOutlet, setEditOutlet] = useState(outletName);
  const [editing, setEditing] = useState(false);
  const pageRef = useRef();

  useEffect(() => {
    if (pageRef.current) {
      gsap.fromTo(pageRef.current.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.07 });
    }
  }, []);

  const handleSave = () => {
    dispatch(updateOutletInfo({ outletName: editOutlet, adminName: editName }));
    setEditing(false);
  };

  return (
    <div ref={pageRef} style={s.page}>
      <div style={s.header}>
        <div style={s.avatarWrap}><MdOutlineLocalShipping /></div>
        <div style={s.name}>{adminName}</div>
        <div style={s.role}>Outlet Admin · {outletName}</div>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Appearance</div>
        <div style={s.card}>
          <div style={s.row}>
            <div style={s.rowLeft}>
              <div style={s.icon}>{theme === 'dark' ? <FiMoon size={15} /> : <FiSun size={15} />}</div>
              <div>
                <div style={s.label}>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</div>
                <div style={s.sub}>Switch app appearance</div>
              </div>
            </div>
            <Toggle on={theme === 'dark'} onToggle={() => dispatch(toggleTheme())} />
          </div>
        </div>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Admin Settings</div>
        <div style={s.card}>
          <div style={s.row}>
            <div style={s.rowLeft}>
              <div style={s.icon}><FiEdit2 size={14} /></div>
              <div>
                <div style={s.label}>Admin Name</div>
                {editing ? (
                  <input style={s.inp} value={editName} onChange={e => setEditName(e.target.value)} />
                ) : (
                  <div style={s.sub}>{adminName}</div>
                )}
              </div>
            </div>
            {editing ? (
              <button style={s.saveBtn} onClick={handleSave}><FiCheck size={12} style={{ marginRight: 3 }} />Save</button>
            ) : (
              <button style={{ ...s.saveBtn, background: 'rgba(255,255,255,0.05)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={() => setEditing(true)}>Edit</button>
            )}
          </div>
          <div style={s.rowLast}>
            <div style={s.rowLeft}>
              <div style={s.icon}><MdOutlineLocalShipping size={15} /></div>
              <div>
                <div style={s.label}>Outlet Name</div>
                {editing ? (
                  <input style={s.inp} value={editOutlet} onChange={e => setEditOutlet(e.target.value)} />
                ) : (
                  <div style={s.sub}>{outletName}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>About</div>
        <div style={s.card}>
          <div style={s.row}>
            <div style={s.rowLeft}>
              <div style={s.icon}><FiInfo size={14} /></div>
              <div>
                <div style={s.label}>DeliveryFlow</div>
                <div style={s.sub}>Rider Cash Manager</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'DM Mono',monospace" }}>v1.0.0</div>
          </div>
        </div>
      </div>

      <div style={s.version}>DELIVERYFLOW · ADMIN PANEL · 2025</div>
    </div>
  );
}
