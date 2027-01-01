import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiErrorHandler } from './shared/http-error.handler';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ubber-backend' });
});

// Rotas da API montadas pelo index.ts
// app.use('/api', apiRouter);

// Middleware de tratamento de erros unificado (deve ser o último)
app.use(apiErrorHandler);

export default app;
