import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRouter from './routes/index';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ubber-backend' });
});

app.use('/api', apiRouter);

export default app;