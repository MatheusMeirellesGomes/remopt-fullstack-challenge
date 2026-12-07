import { ThemeProvider } from '@mui/material';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { makeStore, type RootState } from '@/store';
import { theme } from '@/theme/theme';
import type { Product } from '@/types';

/** Renderiza um componente com Redux + tema, como na aplicação real. */
export function renderWithProviders(ui: ReactElement, preloadedState?: Partial<RootState>) {
  const store = makeStore(preloadedState);
  const result = render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </Provider>,
  );
  return { store, ...result };
}

export function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: 'Café torrado 500g',
    description: 'Café especial',
    category: 'Mercearia',
    priceCents: 1890,
    stock: 10,
    createdAt: '2026-12-07T12:00:00.000Z',
    updatedAt: '2026-12-07T12:00:00.000Z',
    ...overrides,
  };
}
