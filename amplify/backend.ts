import { defineBackend } from '@aws-amplify/backend';
import { defineFunction } from '@aws-amplify/backend';
import { auth } from './auth/resource';

// Função Lambda que hospeda o servidor Express existente (via serverless-http).
// O código da função vive em backend/src/lambda.ts e expõe `handler`.
const api = defineFunction({
  name: 'ubber-api',
  entry: '../backend/src/lambda.ts',
});

export const backend = defineBackend({
  auth,
  api,
});
