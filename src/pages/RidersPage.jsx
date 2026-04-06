import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addRider, toggleRiderActive, toggleRiderAvailableToday, removeRider } from '../store/slices/ridersSlice.js';
import { removeRiderFromToday } from '../store/slices/transactionsSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { gsap } from 'gsap';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { FiPlus, FiUsers, FiToggleLeft, FiToggleRight, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import PageHeader from '../components/layout/PageHeader.jsx';

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

export default function RidersPage() {
  const dispatch = useDispatch();
  const riders = useSelector(s => s.riders.list);
  const transactions = useSelector(s => s.transactions.list);
  const [tab, setTab] = useState('active');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const ref = useRef();

  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current.querySelectorAll('.rider-card'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06 });
  }, [tab]);

  const month = new Date().getMonth();
  const year = new Date().getFullYear();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
  const today = new Date().toISOString().split('T')[0];

  const getRiderStats = (riderId) => {
    const txns = transactions.filter(t => t.riderId === riderId && t.date.startsWith(monthStr) && t.submitted);
    const expected = txns.reduce((s, t) => s + t.expectedAmount, 0);
    const received = txns.reduce((s, t) => s + t.cashReceived + t.digitalReceived, 0);
    const pending = txns.reduce((s, t) => s + t.pendingAmount, 0);
    const pct = expected > 0 ? Math.min(100, Math.round(received / expected * 100)) : 0;
    return { expected, received, pending, pct, days: txns.length };
  };

  // Get today's txn for this rider to show in card
  const getTodayTxn = (riderId) => transactions.find(t => t.riderId === riderId && t.date === today);

  const filtered = riders.filter(r => tab === 'active' ? r.isActive : !r.isActive);

  const handleAdd = () => {
    if (!name.trim()) return;
    dispatch(addRider({ name: name.trim(), phone: phone.trim() }));
    dispatch(showToast({ type: 'success', message: `Rider "${name}" added!` }));
    setName(''); setPhone(''); setShowForm(false);
  };

  // Toggle today: if removing from today, also clear their today transaction
  const handleToggleToday = (rider) => {
    if (rider.isAvailableToday) {
      // Removing from today → clear today's transaction
      dispatch(removeRiderFromToday(rider.id));
      dispatch(showToast({ type: 'info', message: `${rider.name} removed from today. Today's entry cleared.` }));
    } else {
      dispatch(showToast({ type: 'info', message: `${rider.name} added to today. Admin can now submit amount.` }));
    }
    dispatch(toggleRiderAvailableToday(rider.id));
  };

  const cardStyle = {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '20px 24px',
    marginBottom: 12,
  };

  const tabStyle = (active) => ({
    padding: '7px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    background: active ? 'rgba(240,160,48,0.14)' : 'rgba(255,255,255,0.03)',
    border: `1px solid ${active ? 'rgba(240,160,48,0.25)' : 'var(--border)'}`,
    color: active ? 'var(--amber-light)' : 'var(--text-muted)',
  });

  return (
    <div style={{ padding: '28px 32px', minHeight: '100vh' }}>
      <PageHeader
        title="Riders"
        subtitle={`${riders.length} total · ${riders.filter(r => r.isAvailableToday).length} active today`}
        action={
          <button onClick={() => setShowForm(v => !v)} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '9px 18px', borderRadius: 11,
            background: 'linear-gradient(135deg,rgba(240,160,48,0.25),rgba(232,106,26,0.18))',
            border: '1px solid rgba(240,160,48,0.3)', color: 'var(--amber-light)',
            fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            {showForm ? <FiX size={14} /> : <FiPlus size={14} />}
            {showForm ? 'Cancel' : 'Add Rider'}
          </button>
        }
      />

      {/* Add Rider Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius)', padding: '24px', marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>New Rider Details</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end' }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 }}>Full Name</div>
              <input style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit' }} placeholder="Ravi Kumar" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 }}>Phone</div>
              <input style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit' }} placeholder="9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <button onClick={handleAdd} style={{ padding: '10px 20px', borderRadius: 10, background: 'rgba(46,201,154,0.15)', border: '1px solid rgba(46,201,154,0.25)', color: 'var(--green-acc)', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiCheck size={14} /> Add Rider
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button style={tabStyle(tab === 'active')} onClick={() => setTab('active')}>Active ({riders.filter(r => r.isActive).length})</button>
        <button style={tabStyle(tab === 'inactive')} onClick={() => setTab('inactive')}>Inactive ({riders.filter(r => !r.isActive).length})</button>
      </div>

      <div ref={ref}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <FiUsers size={40} style={{ opacity: 0.15, display: 'block', margin: '0 auto 12px' }} />
            No {tab} riders
          </div>
        )}

        {filtered.map(rider => {
          const stats = getRiderStats(rider.id);
          const todayTxn = getTodayTxn(rider.id);
          const pieData = [
            { value: stats.pct, color: rider.color },
            { value: 100 - stats.pct, color: 'rgba(255,255,255,0.05)' },
          ];

          return (
            <div key={rider.id} className="rider-card" style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                {/* Donut */}
                <div style={{ position: 'relative', width: 70, height: 70, flexShrink: 0 }}>
                  <ResponsiveContainer width={70} height={70}>
                    <PieChart>
                      <Pie data={pieData} innerRadius={24} outerRadius={33} startAngle={90} endAngle={-270} dataKey="value" stroke="none">
                        {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: 'var(--text-primary)' }}>{stats.pct}%</div>
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{rider.name}</div>
                    <div style={{ fontSize: 9, padding: '2px 7px', borderRadius: 5, fontWeight: 700, background: rider.isActive ? 'rgba(46,201,154,0.1)' : 'rgba(255,255,255,0.05)', color: rider.isActive ? 'var(--green-acc)' : 'var(--text-muted)', border: `1px solid ${rider.isActive ? 'rgba(46,201,154,0.2)' : 'var(--border)'}` }}>
                      {rider.isActive ? '● ACTIVE' : '● INACTIVE'}
                    </div>
                    {rider.isAvailableToday && (
                      <div style={{ fontSize: 9, padding: '2px 7px', borderRadius: 5, fontWeight: 700, background: 'rgba(240,160,48,0.1)', color: 'var(--amber-light)', border: '1px solid rgba(240,160,48,0.2)' }}>TODAY</div>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{rider.phone || 'No phone'} · Joined {rider.joinedAt}</div>

                  {/* Today's amounts if available */}
                  {rider.isAvailableToday && todayTxn?.submitted && (
                    <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                      {[
                        { l: "Today's Expected", v: fmt(todayTxn.expectedAmount), c: 'var(--text-secondary)' },
                        { l: "Cash", v: fmt(todayTxn.cashReceived), c: 'var(--green-acc)' },
                        { l: "Digital", v: fmt(todayTxn.digitalReceived), c: 'var(--blue-acc)' },
                        { l: "Pending", v: fmt(todayTxn.pendingAmount), c: todayTxn.pendingAmount > 0 ? 'var(--red-acc)' : 'var(--text-muted)' },
                      ].map(item => (
                        <div key={item.l} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px' }}>
                          <div style={{ fontSize: 8, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6 }}>{item.l}</div>
                          <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: item.c }}>{item.v}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {rider.isAvailableToday && !todayTxn?.submitted && (
                    <div style={{ marginTop: 6, fontSize: 10, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      ⏳ No amount submitted yet for today
                    </div>
                  )}
                </div>

                {/* Monthly Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 100px)', gap: 8, flexShrink: 0 }}>
                  {[
                    { label: 'Days', value: stats.days, color: 'var(--text-secondary)' },
                    { label: 'Received', value: fmt(stats.received), color: 'var(--green-acc)' },
                    { label: 'Pending', value: fmt(stats.pending), color: stats.pending > 0 ? 'var(--red-acc)' : 'var(--text-muted)' },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 9, padding: '8px 10px' }}>
                      <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>{s.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: s.color, marginTop: 3 }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button
                    onClick={() => handleToggleToday(rider)}
                    style={{
                      padding: '7px 12px', borderRadius: 9, fontSize: 11, fontWeight: 600,
                      background: rider.isAvailableToday ? 'rgba(232,106,26,0.1)' : 'rgba(46,201,154,0.1)',
                      border: `1px solid ${rider.isAvailableToday ? 'rgba(232,106,26,0.2)' : 'rgba(46,201,154,0.2)'}`,
                      color: rider.isAvailableToday ? 'var(--orange-acc)' : 'var(--green-acc)',
                      cursor: 'pointer', fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap',
                    }}
                  >
                    {rider.isAvailableToday ? <FiToggleRight size={13} /> : <FiToggleLeft size={13} />}
                    {rider.isAvailableToday ? 'Today ✓' : 'Add Today'}
                  </button>
                  <button
                    onClick={() => {
                      dispatch(toggleRiderActive(rider.id));
                      dispatch(showToast({ type: 'info', message: `${rider.name} ${rider.isActive ? 'deactivated' : 'activated'}` }));
                    }}
                    style={{ padding: '7px 12px', borderRadius: 9, fontSize: 11, fontWeight: 600, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    {rider.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => {
                      dispatch(removeRider(rider.id));
                      dispatch(showToast({ type: 'info', message: `${rider.name} removed` }));
                    }}
                    style={{ padding: '7px 10px', borderRadius: 9, background: 'rgba(224,64,64,0.08)', border: '1px solid rgba(224,64,64,0.15)', color: 'var(--red-acc)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
