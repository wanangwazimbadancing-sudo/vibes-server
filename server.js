import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import userRoutes from './Routes/UserRoutes.js';

const app = express();

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
}));
app.use(cors(), express.json());
app.use(userRoutes);

app.listen(3000, () => console.log('Server running on port 3000'));