import sls from 'serverless-http';
import { app } from './app';

/**
 * Handler da AWS Lambda para o backend Ubber.
 * Adaptado via serverless-http para receber eventos API Gateway / ALB
 * e encaminhar para o aplicativo Express.
 */
export const handler = sls(app, {
  // Passa o cabeçalho original do host para o Express interpretar URLs corretamente
  binary: ['application/octet-stream'],
});

export default handler;