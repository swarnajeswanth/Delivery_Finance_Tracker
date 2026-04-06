import { useSelector } from 'react-redux';
import { FiTrendingUp, FiCheckCircle, FiAlertCircle, FiClock } from 'react-icons/fi';

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="animate-card" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '20px 24px',
      display: 'flex', flexDirection: 'column', gap: 12,
      position: 'relative', overflow: 'hidden',
      transition: 'all 0.25s ease',
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 100, height: 100,
        background: `radial-gradient(circle at 80% 20%, ${color}18 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</div>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
          <Icon size={16} />
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: 'var(--text-primary)', letterSpacing: '-1px' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}

export default function TodayBalanceCard() {
  const transactions = useSelector(s => s.transactions.list);
  const riders = useSelector(s => s.riders.list);
  // Uses selectedDate so clicking chart updates this panel
  const selectedDate = useSelector(s => s.transactions.selectedDate);
  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = selectedDate === todayStr;

  // For "today" mode: only count riders active today; for historical: all submitted txns
  const activeRiders = riders.filter(r => r.isAvailableToday && r.isActive);
  const dateTxns = transactions.filter(t => t.date === selectedDate && t.submitted);
  const totalCash = dateTxns.reduce((s, t) => s + (t.cashReceived || 0), 0);
  const totalDigital = dateTxns.reduce((s, t) => s + (t.digitalReceived || 0), 0);
  const totalPending = dateTxns.reduce((s, t) => s + (t.pendingAmount || 0), 0);
  const totalReceived = totalCash + totalDigital;
  const allSubmitted = isToday
    ? activeRiders.length > 0 && dateTxns.length >= activeRiders.length
    : dateTxns.length > 0;

  const dateLabel = isToday
    ? 'Today'
    : new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const submissionSub = isToday
    ? (allSubmitted ? '✓ All riders submitted' : `${dateTxns.length}/${activeRiders.length} riders submitted`)
    : `${dateTxns.length} riders · ${dateLabel}`;

  return (
    <div>
      {/* Date indicator banner when viewing a past day */}
      {!isToday && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', marginBottom: 12,
          background: 'rgba(240,160,48,0.08)', border: '1px solid rgba(240,160,48,0.2)',
          borderRadius: 10, width: 'fit-content',
        }}>
          <FiClock size={12} color="var(--amber-light)" />
          <span style={{ fontSize: 12, color: 'var(--amber-light)', fontWeight: 600 }}>
            Viewing: {dateLabel}
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>— click a bar to change date</span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard
          label={isToday ? 'Total Received Today' : `Total Received · ${dateLabel}`}
          value={fmt(totalReceived)} icon={FiTrendingUp} color="var(--green-acc)"
          sub={submissionSub}
        />
        <StatCard label="Cash Received" value={fmt(totalCash)} icon={FiCheckCircle} color="var(--amber-light)" sub="Physical cash handover" />
        <StatCard label="Digital (UPI)" value={fmt(totalDigital)} icon={FiCheckCircle} color="var(--blue-acc)" sub="PhonePe / GPay" />
        <StatCard label="Pending" value={fmt(totalPending)} icon={FiAlertCircle} color="var(--red-acc)"
          sub={totalPending > 0 ? 'Needs collection' : 'No pending amounts'} />
      </div>
    </div>
  );
}
