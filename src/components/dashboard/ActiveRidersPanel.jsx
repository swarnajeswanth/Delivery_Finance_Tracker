import { useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { openModal } from '../../store/slices/uiSlice.js';
import { gsap } from 'gsap';
import { FiPlus, FiClock, FiEdit2 } from 'react-icons/fi';

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

export default function ActiveRidersPanel() {
  const dispatch = useDispatch();
  const riders = useSelector(s => s.riders.list);
  const transactions = useSelector(s => s.transactions.list);
  const barsRef = useRef([]);
  const today = new Date().toISOString().split('T')[0];
  const activeRiders = riders.filter(r => r.isActive && r.isAvailableToday);

  useEffect(() => {
    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      gsap.fromTo(bar, { width: '0%' }, { width: bar.dataset.w, duration: 0.9, delay: i * 0.1, ease: 'power2.out' });
    });
  }, [activeRiders.length]);

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Active Riders Today</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{activeRiders.length} riders on duty</div>
        </div>
      </div>

      {activeRiders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
          <FiClock size={32} style={{ opacity: 0.2, display: 'block', margin: '0 auto 10px' }} />
          No active riders assigned for today
        </div>
      )}

      {activeRiders.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 160px', gap: 8, padding: '0 0 8px', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          {['Rider', 'Expected', 'Cash', 'Digital', 'Pending', 'Progress', 'Action'].map(h => (
            <div key={h} style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</div>
          ))}
        </div>
      )}

      {activeRiders.map((rider, idx) => {
        const txn = transactions.find(t => t.riderId === rider.id && t.date === today);
        const expected = txn?.expectedAmount || 0;
        const cash = txn?.cashReceived || 0;
        const digital = txn?.digitalReceived || 0;
        const pending = txn?.pendingAmount || 0;
        const received = cash + digital;
        const pct = expected > 0 ? Math.min(100, Math.round(received / expected * 100)) : 0;
        const submitted = txn?.submitted || false;
        const barColor = pct === 100 ? 'var(--green-acc)' : pending > 0 ? 'var(--red-acc)' : 'var(--amber-light)';

        const openSubmit = () => dispatch(openModal({
          type: 'submitAmount',
          data: {
            riderId: rider.id,
            // pass existing values for edit pre-fill
            existingTxn: txn ? {
              expectedAmount: txn.expectedAmount,
              cashReceived: txn.cashReceived,
              digitalReceived: txn.digitalReceived,
            } : null,
          },
        }));

        return (
          <div key={rider.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 160px', gap: 8, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,180,80,0.05)' }}>
            {/* Rider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: `${rider.color}22`, border: `1px solid ${rider.color}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: rider.color, flexShrink: 0 }}>{rider.avatar}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{rider.name}</div>
                <div style={{ fontSize: 10, color: submitted ? (pending > 0 ? 'var(--orange-acc)' : 'var(--green-acc)') : 'var(--text-muted)' }}>
                  {submitted ? (pending > 0 ? '⚠ Pending' : '✓ Done') : 'Not submitted'}
                </div>
              </div>
            </div>
            {/* Amounts */}
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{fmt(expected)}</div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, color: 'var(--green-acc)' }}>{fmt(cash)}</div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, color: 'var(--blue-acc)' }}>{fmt(digital)}</div>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, color: pending > 0 ? 'var(--red-acc)' : 'var(--text-muted)' }}>{fmt(pending)}</div>
            {/* Progress */}
            <div>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pct}%</span>
              <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden', marginTop: 4 }}>
                <div ref={el => barsRef.current[idx] = el} data-w={`${pct}%`} style={{ height: '100%', width: '0%', borderRadius: 3, background: barColor }} />
              </div>
            </div>
            {/* Action — Enter OR Submit + Edit */}
            <div style={{ display: 'flex', gap: 5 }}>
              {!submitted ? (
                <button
                  onClick={openSubmit}
                  style={{
                    flex: 1, padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                    background: 'rgba(240,160,48,0.15)', border: '1px solid rgba(240,160,48,0.25)',
                    color: 'var(--amber-light)', cursor: 'pointer', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                  }}
                >
                  <FiPlus size={11} /> Enter
                </button>
              ) : (
                <>
                  <div style={{
                    flex: 1, padding: '6px 8px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                    background: 'rgba(46,201,154,0.08)', border: '1px solid rgba(46,201,154,0.18)',
                    color: 'var(--green-acc)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    whiteSpace: 'nowrap',
                  }}>
                    ✓
                  </div>
                  <button
                    onClick={openSubmit}
                    title="Edit submitted amount"
                    style={{
                      padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                      background: 'rgba(74,158,255,0.12)', border: '1px solid rgba(74,158,255,0.22)',
                      color: 'var(--blue-acc)', cursor: 'pointer', fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <FiEdit2 size={11} /> Edit
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
