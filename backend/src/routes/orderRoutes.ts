import { Router } from 'express';
import * as orderController from '../controllers/orderController';

export const orderRoutes = Router();

orderRoutes.post('/', orderController.create);
orderRoutes.get('/', orderController.list);
orderRoutes.get('/:id', orderController.show);
