import 'dotenv/config';
import { app } from './app';
import apiRouter from './routes/index';

// Monta as rotas da API sob /api
app.use('/api', apiRouter);

// Exporta o handler da AWS Lambda (usado pelo Amplify / serverless-http)
export { handler } from './lambda';

// Quando executado localmente (não como Lambda), inicia o servidor na porta configurada
if (process.env.NODE_ENV !== 'production' || !process.env.AMPLIFY) {
  const PORT = Number(process.env.PORT) || 3000;

  app.listen(PORT, () => {
    console.log(`🚀 Ubber backend rodando na porta ${PORT}`);
    console.log(`📖 Health check: http://localhost:${PORT}/health`);
  });
}
