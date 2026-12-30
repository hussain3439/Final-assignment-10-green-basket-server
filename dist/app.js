import express from 'express';
import { productRouter } from './modules/products/products.routes.js';
import router from './routes/index.js';
const app = express();
app.use(express.json());
app.use('/api/v1', router);
app.get('/', (req, res) => {
    res.send('Hello green basket!');
});
// app.listen(5000);
export default app;
