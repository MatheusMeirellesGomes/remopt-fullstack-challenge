import { Router } from 'express';
import * as productController from '../controllers/productController';

export const productRoutes = Router();

productRoutes.get('/', productController.list);
productRoutes.get('/categories', productController.listCategories);
productRoutes.get('/meal-options', productController.listMealProducts);
productRoutes.get('/:id', productController.show);
productRoutes.post('/', productController.create);
productRoutes.put('/:id', productController.update);
