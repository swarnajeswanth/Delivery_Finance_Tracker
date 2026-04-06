import { createSlice } from '@reduxjs/toolkit';

const outletSlice = createSlice({
  name: 'outlet',
  initialState: {
    outletName: 'QuickDeliver Hub',
    adminName: 'Admin',
    currency: '₹',
  },
  reducers: {
    updateOutletInfo(state, { payload }) {
      if (payload.outletName) state.outletName = payload.outletName;
      if (payload.adminName) state.adminName = payload.adminName;
      if (payload.currency) state.currency = payload.currency;
    },
  },
});

export const { updateOutletInfo } = outletSlice.actions;
export default outletSlice.reducer;
