import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Mensagens rápidas (snackbar) de sucesso/erro exibidas no canto da tela. */
export interface Notification {
  id: number;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState: { current: null as Notification | null },
  reducers: {
    notify: {
      reducer(state, action: PayloadAction<Notification>) {
        state.current = action.payload;
      },
      prepare(message: string, severity: Notification['severity'] = 'success') {
        return { payload: { id: Date.now(), message, severity } };
      },
    },
    dismiss(state) {
      state.current = null;
    },
  },
});

export const { notify, dismiss } = notificationSlice.actions;
export const notificationReducer = notificationSlice.reducer;
