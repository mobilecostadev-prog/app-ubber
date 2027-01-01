import { Server } from 'http';
import { createServer, proxy } from 'serverless-http';
import { app } from './app';

let server: Server | undefined;

// Cria o servidor HTTP a partir do app Express (uma única vez, reuso em cold/warm start)
if (!server) {
  server = createServer(app);
}

/**
 * Handler da AWS Lambda para o backend Ubber.
 * Adaptado via serverless-http para receber eventos API Gateway / ALB
 * e encaminhar para o aplicativo Express.
 */
export const handler = proxy(server, {
  // Passa o cabeçalho original do host para o Express interpretar URLs corretamente
  binary: ['application/octet-stream'],
});

export default handler;