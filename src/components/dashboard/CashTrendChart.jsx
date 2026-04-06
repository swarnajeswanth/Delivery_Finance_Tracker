import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  Cell, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { setSelectedDate } from '../../store/slices/transactionsSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { FiDownload, FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function fmt(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

/**
 * Generate a comprehensive day report CSV:
 * Section 1: Day's transactions (Expected, Cash, Digital, Pending, Cleared)
 * Section 2: Pending balances accumulated UP TO that date per rider,
 *             with each rider's dates listed in ascending order
 */
function generateDayReportCSV(dayDate, allTransactions, riders) {
  const riderMap = Object.fromEntries(riders.map(r => [r.id, r.name]));

  // Section 1 — day's transactions
  const dayTxns = allTransactions
    .filter(t => t.date === dayDate && t.submitted)
    .map(t => ({
      ...t,
      riderName: riderMap[t.riderId] || t.riderId,
    }));

  let csv = `DAILY REPORT — ${dayDate}\n\n`;
  csv += `SECTION 1: Transaction Summary for ${dayDate}\n`;
  csv += 'Rider,Expected,Cash Received,Digital Received,Pending,Cleared Amount,Cleared Date,Payment Method\n';
  if (dayTxns.length === 0) {
    csv += '(No submissions for this day)\n';
  } else {
    dayTxns.forEach(t => {
      csv += `${t.riderName},${t.expectedAmount},${t.cashReceived},${t.digitalReceived},${t.pendingAmount},${t.clearedAmount},${t.clearedDate || '-'},${t.clearedPaymentMethod || '-'}\n`;
    });
    const totals = dayTxns.reduce((acc, t) => ({
      expected: acc.expected + t.expectedAmount,
      cash: acc.cash + t.cashReceived,
      digital: acc.digital + t.digitalReceived,
      pending: acc.pending + t.pendingAmount,
    }), { expected: 0, cash: 0, digital: 0, pending: 0 });
    csv += `TOTAL,${totals.expected},${totals.cash},${totals.digital},${totals.pending},,\n`;
  }

  // Section 2 — pending balances up to this date, grouped per rider, ascending dates
  csv += `\nSECTION 2: Outstanding Pending Balances (Up to ${dayDate})\n`;
  csv += 'Rider,Date (Ascending),Expected,Cash,Digital,Pending,Payment Status\n';

  const pendingTxns = allTransactions
    .filter(t => t.submitted && t.pendingAmount > 0 && t.date <= dayDate)
    .map(t => ({ ...t, riderName: riderMap[t.riderId] || t.riderId }));

  if (pendingTxns.length === 0) {
    csv += '(No outstanding balances up to this date)\n';
  } else {
    // Group by rider
    const byRider = {};
    pendingTxns.forEach(t => {
      if (!byRider[t.riderId]) byRider[t.riderId] = { name: t.riderName, txns: [] };
      byRider[t.riderId].txns.push(t);
    });

    Object.values(byRider).forEach(({ name, txns }) => {
      // Sort each rider's txns in ascending date order
      const sorted = [...txns].sort((a, b) => a.date.localeCompare(b.date));
      sorted.forEach((t, i) => {
        const riderLabel = i === 0 ? name : ''; // show name only on first row per rider
        csv += `${riderLabel},${t.date},${t.expectedAmount},${t.cashReceived},${t.digitalReceived},${t.pendingAmount},${t.clearedPaymentMethod ? 'Partial - ' + t.clearedPaymentMethod : 'Unpaid'}\n`;
      });
      const riderTotal = sorted.reduce((s, t) => s + t.pendingAmount, 0);
      csv += `,RIDER TOTAL,,,,${riderTotal},\n`;
      csv += '\n'; // blank line between riders
    });

    const grandTotal = pendingTxns.reduce((s, t) => s + t.pendingAmount, 0);
    csv += `GRAND TOTAL OUTSTANDING,,,,,${grandTotal},\n`;
  }

  return csv;
}

/**
 * Monthly report CSV
 */
function generateMonthReportCSV(year, month, allTransactions, riders) {
  const riderMap = Object.fromEntries(riders.map(r => [r.id, r.name]));
  const mStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  const mTxns = allTransactions
    .filter(t => t.date.startsWith(mStr) && t.submitted)
    .map(t => ({ ...t, riderName: riderMap[t.riderId] || t.riderId }))
    .sort((a, b) => a.date.localeCompare(b.date));

  let csv = `MONTHLY REPORT — ${MONTHS[month]} ${year}\n\n`;
  csv += 'Date,Rider,Expected,Cash Received,Digital Received,Pending,Cleared Amount,Cleared Date,Payment Method\n';
  mTxns.forEach(t => {
    csv += `${t.date},${t.riderName},${t.expectedAmount},${t.cashReceived},${t.digitalReceived},${t.pendingAmount},${t.clearedAmount},${t.clearedDate || '-'},${t.clearedPaymentMethod || '-'}\n`;
  });

  const totals = mTxns.reduce((acc, t) => ({
    expected: acc.expected + t.expectedAmount,
    cash: acc.cash + t.cashReceived,
    digital: acc.digital + t.digitalReceived,
    pending: acc.pending + t.pendingAmount,
  }), { expected: 0, cash: 0, digital: 0, pending: 0 });
  csv += `TOTAL,,${totals.expected},${totals.cash},${totals.digital},${totals.pending},,\n`;

  return csv;
}

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(20,12,3,0.97)', border: '1px solid rgba(255,180,80,0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>Day {label}</div>
      <div style={{ color: 'var(--green-acc)', fontFamily: 'DM Mono', fontWeight: 700, fontSize: 15 }}>{fmt(payload[0]?.value || 0)}</div>
    </div>
  );
};

export default function CashTrendChart() {
  const dispatch = useDispatch();
  const transactions = useSelector(s => s.transactions.list);
  const riders = useSelector(s => s.riders.list);
  const selectedDate = useSelector(s => s.transactions.selectedDate);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const chartData = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTxns = transactions.filter(t => t.date === dateStr && t.submitted);
    return {
      day: d, dateStr,
      received: dayTxns.reduce((s, t) => s + t.cashReceived + t.digitalReceived, 0),
    };
  });

  const handleDownloadDay = () => {
    const csv = generateDayReportCSV(selectedDate, transactions, riders);
    downloadCSV(csv, `report_${selectedDate}.csv`);
    dispatch(showToast({ type: 'success', message: `Day report for ${selectedDate} downloaded!` }));
  };

  const handleDownloadMonth = () => {
    const csv = generateMonthReportCSV(year, month, transactions, riders);
    downloadCSV(csv, `report_${MONTHS[month]}_${year}.csv`);
    dispatch(showToast({ type: 'success', message: `Monthly report downloaded!` }));
  };

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Cash Trend</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            Click any bar to view that day's totals above ↑ and download its report
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Month navigator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 10, padding: '5px 10px' }}>
            <FiCalendar size={13} color="var(--text-muted)" />
            <button style={{ padding: 0, color: 'var(--text-muted)', cursor: 'pointer' }} onClick={prevMonth}><FiChevronLeft size={14} /></button>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', minWidth: 120, textAlign: 'center' }}>{MONTHS[month]} {year}</span>
            <button style={{ padding: 0, color: 'var(--text-muted)', cursor: 'pointer' }} onClick={nextMonth}><FiChevronRight size={14} /></button>
          </div>
          {/* Monthly report */}
          <button
            onClick={handleDownloadMonth}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, background: 'rgba(46,201,154,0.1)', border: '1px solid rgba(46,201,154,0.2)', color: 'var(--green-acc)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            <FiDownload size={13} /> Monthly Report
          </button>
          {/* Day report — only shows when a date is selected */}
          {selectedDate && (
            <button
              onClick={handleDownloadDay}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, background: 'rgba(240,160,48,0.1)', border: '1px solid rgba(240,160,48,0.2)', color: 'var(--amber-light)', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <FiDownload size={13} /> Report: {selectedDate}
            </button>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,180,80,0.05)" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#806040' }} axisLine={false} tickLine={false} interval={2} />
          <YAxis
            tick={{ fontSize: 10, fill: '#806040' }} axisLine={false} tickLine={false}
            tickFormatter={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="received" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.dateStr === selectedDate ? 'var(--amber-light)' : 'rgba(46,201,154,0.65)'}
                cursor="pointer"
                onClick={() => dispatch(setSelectedDate(entry.dateStr))}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Selected date indicator */}
      {selectedDate && (
        <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
          ↑ Stats panel above shows data for <span style={{ color: 'var(--amber-light)', fontWeight: 700 }}>{selectedDate}</span>
        </div>
      )}
    </div>
  );
}
