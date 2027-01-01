import 'dotenv/config';
import { app } from './app';

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Ubber backend rodando na porta ${PORT}`);
  console.log(`📖 Health check: http://localhost:${PORT}/health`);
});