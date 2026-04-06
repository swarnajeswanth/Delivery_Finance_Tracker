import { createSlice } from '@reduxjs/toolkit';

const today = new Date().toISOString().split('T')[0];
const genId = () => 't' + Date.now() + Math.random().toString(36).slice(2, 6);

function getPrevDate(days) {
  const d = new Date(); d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}
function getDateDaysAgo(days) {
  const d = new Date(); d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

const initialTransactions = [
  {
    id: 't1', riderId: 'r1', date: today,
    expectedAmount: 5000, cashReceived: 3000, digitalReceived: 1000,
    pendingAmount: 1000, clearedAmount: 0, clearedDate: null,
    clearedPaymentMethod: null, submitted: true,
  },
  {
    id: 't2', riderId: 'r2', date: today,
    expectedAmount: 4500, cashReceived: 4500, digitalReceived: 0,
    pendingAmount: 0, clearedAmount: 0, clearedDate: null,
    clearedPaymentMethod: null, submitted: true,
  },
  {
    id: 't3', riderId: 'r3', date: today,
    expectedAmount: 3200, cashReceived: 0, digitalReceived: 0,
    pendingAmount: 3200, clearedAmount: 0, clearedDate: null,
    clearedPaymentMethod: null, submitted: false,
  },
  {
    id: 't4', riderId: 'r1', date: getPrevDate(1),
    expectedAmount: 4000, cashReceived: 2500, digitalReceived: 500,
    pendingAmount: 1000, clearedAmount: 0, clearedDate: null,
    clearedPaymentMethod: null, submitted: true,
  },
  {
    id: 't5', riderId: 'r4', date: getPrevDate(1),
    expectedAmount: 3500, cashReceived: 3500, digitalReceived: 0,
    pendingAmount: 0, clearedAmount: 0, clearedDate: null,
    clearedPaymentMethod: null, submitted: true,
  },
  ...Array.from({ length: 25 }, (_, i) => ({
    id: 'th' + i,
    riderId: ['r1', 'r2', 'r3', 'r4'][i % 4],
    date: getDateDaysAgo(i + 2),
    expectedAmount: 3000 + Math.floor(Math.random() * 3000),
    cashReceived: 2000 + Math.floor(Math.random() * 2000),
    digitalReceived: Math.floor(Math.random() * 800),
    pendingAmount: Math.floor(Math.random() * 500),
    clearedAmount: 0, clearedDate: null, clearedPaymentMethod: null, submitted: true,
  })),
];

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    list: initialTransactions,
    selectedDate: today,
    selectedMonth: new Date().getMonth(),
    selectedYear: new Date().getFullYear(),
  },
  reducers: {
    // Submit or edit a rider's amount for a given date
    submitRiderAmount(state, { payload }) {
      const { riderId, expectedAmount, cashReceived, digitalReceived, date } = payload;
      const txnDate = date || today;
      const pending = Math.max(0, expectedAmount - cashReceived - digitalReceived);
      const existing = state.list.find(t => t.riderId === riderId && t.date === txnDate);
      if (existing) {
        existing.expectedAmount = expectedAmount;
        existing.cashReceived = cashReceived;
        existing.digitalReceived = digitalReceived;
        existing.pendingAmount = pending;
        existing.submitted = true;
      } else {
        state.list.push({
          id: genId(), riderId, date: txnDate,
          expectedAmount, cashReceived, digitalReceived,
          pendingAmount: pending, clearedAmount: 0, clearedDate: null,
          clearedPaymentMethod: null, submitted: true,
        });
      }
    },

    // Remove a rider's today transaction (when removed from today's duty)
    removeRiderFromToday(state, { payload: riderId }) {
      state.list = state.list.filter(t => !(t.riderId === riderId && t.date === today));
    },

    // Clear pending with payment method + date
    clearPending(state, { payload }) {
      const t = state.list.find(t => t.id === payload.transactionId);
      if (t) {
        const cleared = Math.min(payload.amount, t.pendingAmount);
        t.pendingAmount -= cleared;
        t.clearedAmount += cleared;
        t.clearedDate = payload.clearedDate || today;
        t.clearedPaymentMethod = payload.paymentMethod || 'cash';
      }
    },

    setSelectedDate(state, { payload }) {
      state.selectedDate = payload;
    },
    setSelectedMonth(state, { payload }) {
      state.selectedMonth = payload.month;
      state.selectedYear = payload.year;
    },
  },
});

export const {
  submitRiderAmount,
  removeRiderFromToday,
  clearPending,
  setSelectedDate,
  setSelectedMonth,
} = transactionsSlice.actions;
export default transactionsSlice.reducer;
