import { Router } from 'express';
import { sequelize } from '../config/database';
import { orderRoutes } from './orderRoutes';
import { productRoutes } from './productRoutes';

export const routes = Router();

/** Usado pelo healthcheck do Docker: responde 200 só se o banco estiver acessível. */
routes.get('/health', async (_req, res) => {
  await sequelize.authenticate();
  res.json({ status: 'ok' });
});

routes.use('/products', productRoutes);
routes.use('/orders', orderRoutes);
