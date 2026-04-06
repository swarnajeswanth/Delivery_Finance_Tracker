import { useSelector, useDispatch } from 'react-redux';
import { openModal } from '../../store/slices/uiSlice.js';
import { MdOutlinePayments } from 'react-icons/md';

function fmt(n) { return '₹' + Number(n||0).toLocaleString('en-IN'); }

function getDayLabel(dateStr) {
  const d = new Date(dateStr), now = new Date();
  const diff = Math.floor((now - d) / (86400000));
  if (diff === 1) return 'Yesterday';
  if (diff <= 7) return `${diff}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function OutstandingPanel() {
  const dispatch = useDispatch();
  const transactions = useSelector(s => s.transactions.list);
  const riders = useSelector(s => s.riders.list);
  const today = new Date().toISOString().split('T')[0];
  const riderMap = Object.fromEntries(riders.map(r => [r.id, r]));

  const outstanding = transactions
    .filter(t => t.pendingAmount > 0 && t.date !== today && t.submitted)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Outstanding</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Previous pending balances</div>
        </div>
        {outstanding.length > 0 && (
          <div style={{ background: 'rgba(224,64,64,0.12)', border: '1px solid rgba(224,64,64,0.2)', borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: 'var(--red-acc)' }}>
            {outstanding.length} pending
          </div>
        )}
      </div>

      {outstanding.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
          <MdOutlinePayments size={32} style={{ opacity: 0.2, display: 'block', margin: '0 auto 10px' }} />
          All balances cleared
        </div>
      ) : outstanding.map(t => {
        const rider = riderMap[t.riderId];
        if (!rider) return null;
        return (
          <div key={t.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 0', borderBottom: '1px solid rgba(255,180,80,0.05)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${rider.color}20`, border: `1px solid ${rider.color}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: rider.color, flexShrink: 0 }}>{rider.avatar}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{rider.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{getDayLabel(t.date)}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 14, fontWeight: 700, color: 'var(--red-acc)' }}>{fmt(t.pendingAmount)}</div>
              <button
                onClick={() => dispatch(openModal({ type: 'clearPending', data: { transaction: t, riderName: rider.name } }))}
                style={{ fontSize: 10, padding: '3px 8px', borderRadius: 6, marginTop: 4, background: 'rgba(46,201,154,0.1)', border: '1px solid rgba(46,201,154,0.2)', color: 'var(--green-acc)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}
              >
                Clear ✓
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
