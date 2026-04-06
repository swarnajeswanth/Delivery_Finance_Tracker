import { createSlice } from '@reduxjs/toolkit';

const today = new Date().toISOString().split('T')[0];

const initialRiders = [
  { id: 'r1', name: 'Arjun Kumar', phone: '9876543210', isActive: true, isAvailableToday: true, joinedAt: '2024-01-10', avatar: 'AK', color: '#e86a1a' },
  { id: 'r2', name: 'Ravi Shankar', phone: '9876543211', isActive: true, isAvailableToday: true, joinedAt: '2024-02-15', avatar: 'RS', color: '#2ec99a' },
  { id: 'r3', name: 'Mahesh Babu', phone: '9876543212', isActive: true, isAvailableToday: false, joinedAt: '2024-03-01', avatar: 'MB', color: '#f0a030' },
  { id: 'r4', name: 'Suresh Reddy', phone: '9876543213', isActive: false, isAvailableToday: false, joinedAt: '2024-01-20', avatar: 'SR', color: '#9b7aff' },
];

const ridersSlice = createSlice({
  name: 'riders',
  initialState: {
    list: initialRiders,
    lastResetDate: today,
  },
  reducers: {
    addRider(state, { payload }) {
      state.list.push({
        id: 'r' + Date.now(),
        name: payload.name,
        phone: payload.phone,
        isActive: true,
        isAvailableToday: true,
        joinedAt: new Date().toISOString().split('T')[0],
        avatar: payload.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
        color: ['#e86a1a','#2ec99a','#f0a030','#9b7aff','#4a9eff','#e04040'][Math.floor(Math.random()*6)],
      });
    },
    toggleRiderActive(state, { payload }) {
      const r = state.list.find(r => r.id === payload);
      if (r) r.isActive = !r.isActive;
    },
    toggleRiderAvailableToday(state, { payload }) {
      const r = state.list.find(r => r.id === payload);
      if (r) r.isAvailableToday = !r.isAvailableToday;
    },
    resetDailyAvailability(state) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (state.lastResetDate !== todayStr) {
        state.list.forEach(r => { r.isAvailableToday = false; });
        state.lastResetDate = todayStr;
      }
    },
    removeRider(state, { payload }) {
      state.list = state.list.filter(r => r.id !== payload);
    },
  },
});

export const { addRider, toggleRiderActive, toggleRiderAvailableToday, resetDailyAvailability, removeRider } = ridersSlice.actions;
export default ridersSlice.reducer;
