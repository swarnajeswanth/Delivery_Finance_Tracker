import { configureStore } from '@reduxjs/toolkit';
import ridersReducer from './slices/ridersSlice.js';
import transactionsReducer from './slices/transactionsSlice.js';
import outletReducer from './slices/outletSlice.js';
import uiReducer from './slices/uiSlice.js';

export const store = configureStore({
  reducer: {
    riders: ridersReducer,
    transactions: transactionsReducer,
    outlet: outletReducer,
    ui: uiReducer,
  },
});

export default store;
