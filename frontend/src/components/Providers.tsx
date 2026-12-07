'use client';

import { CssBaseline, ThemeProvider } from '@mui/material';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { useEffect, useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@/store';
import { hydrateCart } from '@/store/cartSlice';
import { loadCart } from '@/store/cartStorage';
import { theme } from '@/theme/theme';

/**
 * Envolve toda a aplicação com:
 *  - AppRouterCacheProvider: integra os estilos do MUI (Emotion) ao Next.js
 *  - ThemeProvider + CssBaseline: tema visual e reset de CSS
 *  - Provider do Redux: deixa a store disponível para todos os componentes
 */
export function Providers({ children }: { children: ReactNode }) {
  // useState garante que a store é criada uma única vez por navegador
  const [store] = useState(() => makeStore());

  // Carrega o carrinho salvo DEPOIS da primeira renderização, para que o HTML
  // do servidor e o do navegador sejam iguais (evita erro de hidratação).
  useEffect(() => {
    store.dispatch(hydrateCart(loadCart()));
  }, [store]);

  return (
    <AppRouterCacheProvider options={{ key: 'mui' }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Provider store={store}>{children}</Provider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
