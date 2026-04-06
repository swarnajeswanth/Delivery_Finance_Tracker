import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { clearPending } from '../../store/slices/transactionsSlice.js';
import { closeModal, showToast } from '../../store/slices/uiSlice.js';
import { FiCalendar } from 'react-icons/fi';
import { MdOutlinePhoneAndroid, MdOutlineAccountBalanceWallet } from 'react-icons/md';

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

const today = new Date().toISOString().split('T')[0];

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: MdOutlineAccountBalanceWallet, color: 'var(--amber-light)', bg: 'rgba(240,160,48,0.12)', border: 'rgba(240,160,48,0.28)' },
  { id: 'gpay', label: 'GPay', icon: MdOutlinePhoneAndroid, color: 'var(--blue-acc)', bg: 'rgba(74,158,255,0.1)', border: 'rgba(74,158,255,0.25)' },
  { id: 'phonepay', label: 'PhonePe', icon: MdOutlinePhoneAndroid, color: 'var(--purple-acc)', bg: 'rgba(155,122,255,0.1)', border: 'rgba(155,122,255,0.25)' },
];

const s = {
  info: {
    background: 'rgba(224,64,64,0.08)', border: '1px solid rgba(224,64,64,0.2)',
    borderRadius: 12, padding: '12px 14px', marginBottom: 16,
  },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 11, color: 'var(--text-secondary)' },
  val: (c) => ({ fontSize: 14, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: c || 'var(--text-primary)' }),
  sectionLabel: {
    fontSize: 10, color: 'var(--text-secondary)', letterSpacing: 1.2,
    textTransform: 'uppercase', fontWeight: 700, marginBottom: 8,
  },
  inp: {
    width: '100%', padding: '11px 14px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-strong)',
    borderRadius: 12, fontSize: 16, fontWeight: 700,
    color: 'var(--text-primary)', fontFamily: "'DM Mono',monospace",
    outline: 'none', marginBottom: 16,
  },
  dateInp: {
    width: '100%', padding: '10px 14px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-strong)',
    borderRadius: 12, fontSize: 14, fontWeight: 600,
    color: 'var(--text-primary)', fontFamily: 'inherit',
    outline: 'none', marginBottom: 16,
    colorScheme: 'dark',
  },
  btn: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg,rgba(46,201,154,0.25),rgba(30,184,122,0.2))',
    border: '1px solid rgba(46,201,154,0.3)',
    borderRadius: 14, color: 'var(--green-acc)', fontSize: 14, fontWeight: 700,
    cursor: 'pointer', fontFamily: 'inherit',
  },
};

export default function ClearPendingModal({ transaction, riderName }) {
  const dispatch = useDispatch();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [clearedDate, setClearedDate] = useState(today);

  const handleClear = () => {
    const amt = parseFloat(amount) || 0;
    if (!amt || amt <= 0) return;
    dispatch(clearPending({
      transactionId: transaction.id,
      amount: amt,
      paymentMethod,
      clearedDate,
    }));
    dispatch(closeModal());
    const methodLabel = PAYMENT_METHODS.find(m => m.id === paymentMethod)?.label || paymentMethod;
    dispatch(showToast({
      type: 'success',
      message: `${fmt(amt)} cleared via ${methodLabel} for ${riderName}`,
    }));
  };

  return (
    <div>
      {/* Transaction info */}
      <div style={s.info}>
        <div style={s.row}>
          <span style={s.label}>Rider</span>
          <span style={s.val()}>{riderName}</span>
        </div>
        <div style={s.row}>
          <span style={s.label}>Txn Date</span>
          <span style={s.val()}>{transaction.date}</span>
        </div>
        <div style={s.row}>
          <span style={s.label}>Pending</span>
          <span style={s.val('var(--red-acc)')}>{fmt(transaction.pendingAmount)}</span>
        </div>
      </div>

      {/* Amount */}
      <div style={s.sectionLabel}>AMOUNT TO CLEAR (₹)</div>
      <input
        style={s.inp}
        type="number"
        placeholder={transaction.pendingAmount}
        value={amount}
        onChange={e => setAmount(e.target.value)}
        max={transaction.pendingAmount}
      />

      {/* Payment Method */}
      <div style={s.sectionLabel}>PAYMENT METHOD</div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {PAYMENT_METHODS.map(method => {
          const Icon = method.icon;
          const active = paymentMethod === method.id;
          return (
            <button
              key={method.id}
              onClick={() => setPaymentMethod(method.id)}
              style={{
                flex: 1, padding: '10px 8px', borderRadius: 12,
                background: active ? method.bg : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? method.border : 'var(--border)'}`,
                color: active ? method.color : 'var(--text-muted)',
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                transition: 'all 0.15s',
                outline: active ? `2px solid ${method.border}` : 'none',
                outlineOffset: '1px',
              }}
            >
              <Icon size={17} />
              <span style={{ fontSize: 11, fontWeight: 700 }}>{method.label}</span>
              {active && <span style={{ fontSize: 9, opacity: 0.7 }}>✓ selected</span>}
            </button>
          );
        })}
      </div>

      {/* Cleared Date */}
      <div style={s.sectionLabel}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <FiCalendar size={11} /> CLEARED DATE
        </span>
      </div>
      <input
        style={s.dateInp}
        type="date"
        value={clearedDate}
        max={today}
        onChange={e => setClearedDate(e.target.value)}
      />

      {/* Summary */}
      {amount && parseFloat(amount) > 0 && (
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '10px 14px', background: 'rgba(46,201,154,0.06)',
          border: '1px solid rgba(46,201,154,0.15)', borderRadius: 12, marginBottom: 16,
          fontSize: 12, color: 'var(--text-secondary)',
        }}>
          <span>Remaining after clear</span>
          <span style={{ fontFamily: "'DM Mono',monospace", fontWeight: 700, color: transaction.pendingAmount - (parseFloat(amount) || 0) > 0 ? 'var(--orange-acc)' : 'var(--green-acc)' }}>
            {fmt(Math.max(0, transaction.pendingAmount - (parseFloat(amount) || 0)))}
          </span>
        </div>
      )}

      <button style={s.btn} onClick={handleClear}>✓ Clear Balance</button>
    </div>
  );
}
