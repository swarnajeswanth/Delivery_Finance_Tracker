import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: 'dark',
    activePage: 'home',
    modal: null, // { type, data }
    toast: null,
  },
  reducers: {
    setTheme(state, { payload }) {
      state.theme = payload;
      document.documentElement.setAttribute('data-theme', payload);
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
    },
    setActivePage(state, { payload }) { state.activePage = payload; },
    openModal(state, { payload }) { state.modal = payload; },
    closeModal(state) { state.modal = null; },
    showToast(state, { payload }) { state.toast = payload; },
    clearToast(state) { state.toast = null; },
  },
});

export const { setTheme, toggleTheme, setActivePage, openModal, closeModal, showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
