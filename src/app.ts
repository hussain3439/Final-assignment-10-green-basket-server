import express, { type Express, type Request, type Response } from 'express';
import { productRouter } from './modules/products/products.routes.ts';
import router from './routes/index.ts';

const app: Express = express();

app.use(express.json())

app.use('/api/v1', router)

app.get('/', (req: Request, res: Response) => {
  res.send('Hello green basket!');
});

// app.listen(5000);
export default app;