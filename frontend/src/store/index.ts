import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { marketApi } from '@/services/api';
import { cartReducer } from './cartSlice';
import { saveCart } from './cartStorage';
import { notificationReducer } from './notificationSlice';

const rootReducer = combineReducers({
  cart: cartReducer,
  notification: notificationReducer,
  [marketApi.reducerPath]: marketApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/**
 * Cria a store do Redux. É uma função (e não uma constante) para que cada
 * teste e cada requisição tenham sua própria store isolada.
 */
export function makeStore(preloadedState?: Partial<RootState>) {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().concat(marketApi.middleware),
  });

  // Sempre que o carrinho muda, salva no localStorage
  let lastItems = store.getState().cart.items;
  store.subscribe(() => {
    const { items, hydrated } = store.getState().cart;
    if (hydrated && items !== lastItems) {
      lastItems = items;
      saveCart(items);
    }
  });

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
