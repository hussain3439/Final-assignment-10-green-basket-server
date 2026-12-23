import express, { type Request, type Response } from 'express';
import app from '../../app.ts';
import productsController from './products.controller.ts';
import { verifyToken, verifyManager } from '../../config/middleware.ts';

export const productRouter = express.Router();

productRouter.get('/', productsController.getAllProducts)
productRouter.get('/featured', productsController.getFeaturedProducts)
productRouter.get('/discounted', productsController.getDiscountedProducts)
// Get manager's own products (must come before /:id route)
productRouter.get('/me', verifyToken, verifyManager, productsController.getMyProducts)
productRouter.get('/:id', productsController.getSingleProduct)
productRouter.post('/', verifyToken, verifyManager, productsController.createProduct)
productRouter.patch('/:id', verifyToken, verifyManager, productsController.updateProduct)
productRouter.delete('/:id', verifyToken, verifyManager, productsController.deleteProduct)

// mount the router on an app
// app.use('/calendar', router);