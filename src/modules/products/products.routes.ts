import express, { type Request, type Response } from 'express';
import app from '../../app.ts';
import productsController from './products.controller.ts';

export const productRouter = express.Router();

productRouter.get('/', productsController.getAllProducts)
productRouter.get('/featured', productsController.getFeaturedProducts)
productRouter.get('/discounted', productsController.getDiscountedProducts)
productRouter.get('/:id', productsController.getSingleProduct)

// mount the router on an app
// app.use('/calendar', router);