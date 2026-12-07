'use client';

import { Alert, Snackbar } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismiss } from '@/store/notificationSlice';

/** Mostra a notificação atual da store (sucesso/erro) no canto da tela. */
export function Notifier() {
  const dispatch = useAppDispatch();
  const notification = useAppSelector((state) => state.notification.current);

  return (
    <Snackbar
      key={notification?.id}
      open={Boolean(notification)}
      autoHideDuration={4000}
      onClose={(_event, reason) => reason !== 'clickaway' && dispatch(dismiss())}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        variant="filled"
        severity={notification?.severity ?? 'success'}
        onClose={() => dispatch(dismiss())}
        sx={{ borderRadius: 3, boxShadow: 4 }}
      >
        {notification?.message}
      </Alert>
    </Snackbar>
  );
}
