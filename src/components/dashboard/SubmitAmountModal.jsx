import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { submitRiderAmount } from '../../store/slices/transactionsSlice.js';
import { closeModal, showToast } from '../../store/slices/uiSlice.js';
import { FiDollarSign, FiSmartphone, FiCalendar, FiEdit2 } from 'react-icons/fi';
import { MdOutlineLocalShipping } from 'react-icons/md';

const inp = {
  wrap: { marginBottom: 14 },
  label: {
    fontSize: 11, color: 'var(--text-secondary)', letterSpacing: 0.8,
    marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5,
  },
  input: {
    width: '100%', padding: '11px 14px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-strong)',
    borderRadius: 12, fontSize: 16, fontWeight: 700,
    color: 'var(--text-primary)',
    fontFamily: "'DM Mono',monospace",
    outline: 'none',
  },
  derived: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border)',
    borderRadius: 12, marginBottom: 16,
  },
  label2: { fontSize: 11, color: 'var(--text-secondary)' },
  val: (c) => ({ fontSize: 16, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: c }),
  btn: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg,rgba(240,160,48,0.3),rgba(232,106,26,0.22))',
    border: '1px solid rgba(240,160,48,0.35)',
    borderRadius: 14, color: 'var(--amber-light)', fontSize: 14, fontWeight: 700,
    cursor: 'pointer', fontFamily: 'inherit',
  },
};

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

export default function SubmitAmountModal({ riderId, existingTxn }) {
  const dispatch = useDispatch();
  const rider = useSelector(s => s.riders.list.find(r => r.id === riderId));
  const isEdit = !!existingTxn;

  const [expected, setExpected] = useState(existingTxn ? String(existingTxn.expectedAmount) : '');
  const [cash, setCash] = useState(existingTxn ? String(existingTxn.cashReceived) : '');
  const [digital, setDigital] = useState(existingTxn ? String(existingTxn.digitalReceived) : '');

  const today = new Date().toISOString().split('T')[0];
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const exp = parseFloat(expected) || 0;
  const c = parseFloat(cash) || 0;
  const d = parseFloat(digital) || 0;
  const pending = Math.max(0, exp - c - d);

  const handleSubmit = () => {
    if (!exp) return;
    dispatch(submitRiderAmount({ riderId, expectedAmount: exp, cashReceived: c, digitalReceived: d, date: today }));
    dispatch(closeModal());
    dispatch(showToast({
      type: 'success',
      message: isEdit ? `${rider?.name}'s amount updated!` : `${rider?.name}'s amount submitted!`,
    }));
  };

  return (
    <div>
      {/* Rider info */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14,
        padding: '10px 12px', background: 'rgba(255,255,255,0.03)',
        borderRadius: 12, border: '1px solid var(--border)',
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: `${rider?.color || '#e86a1a'}25`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700, color: rider?.color || 'var(--amber-light)',
        }}>
          {rider?.avatar}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{rider?.name}</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
            {isEdit ? <><FiEdit2 size={10} color="var(--blue-acc)" /> Editing submitted entry</> : 'Enter today\'s cash summary'}
          </div>
        </div>
      </div>

      {/* Date badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16,
        padding: '8px 12px', background: 'rgba(240,160,48,0.08)',
        border: '1px solid rgba(240,160,48,0.18)', borderRadius: 10,
      }}>
        <FiCalendar size={12} color="var(--amber-light)" />
        <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>
          {isEdit ? 'Editing for: ' : 'Submitting for: '}
        </span>
        <span style={{ fontSize: 11, color: 'var(--amber-light)', fontWeight: 700 }}>{dateLabel}</span>
      </div>

      <div style={inp.wrap}>
        <div style={inp.label}><MdOutlineLocalShipping size={13} /> EXPECTED AMOUNT (₹)</div>
        <input style={inp.input} type="number" placeholder="0" value={expected} onChange={e => setExpected(e.target.value)} />
      </div>
      <div style={inp.wrap}>
        <div style={inp.label}><FiDollarSign size={13} /> CASH RECEIVED (₹)</div>
        <input style={inp.input} type="number" placeholder="0" value={cash} onChange={e => setCash(e.target.value)} />
      </div>
      <div style={inp.wrap}>
        <div style={inp.label}><FiSmartphone size={13} /> DIGITAL RECEIVED — PhonePe / GPay (₹)</div>
        <input style={inp.input} type="number" placeholder="0" value={digital} onChange={e => setDigital(e.target.value)} />
      </div>

      <div style={inp.derived}>
        <div style={inp.label2}>Pending Amount</div>
        <div style={inp.val(pending > 0 ? 'var(--red-acc)' : 'var(--green-acc)')}>{fmt(pending)}</div>
      </div>

      <button style={inp.btn} onClick={handleSubmit}>
        {isEdit ? '✓ Update Amount' : 'Submit Amount'}
      </button>
    </div>
  );
}
