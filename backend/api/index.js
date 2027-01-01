'use strict';

// Handler serverless do backend Ubber (AWS Amplify / Lambda).
// Reaproveita o mesmo app Express usado localmente; a diferença é que em
// runtime serverless a porta não é ouvida — as requisições vêm do evento
// do API Gateway / ALB via serverless-http.

require('dotenv/config');

let handlerPromise;

async function createHandler() {
  const { handler } = await import('./lambda.js');
  return handler;
}

function getHandler() {
  if (!handlerPromise) {
    handlerPromise = createHandler().catch((error) => {
      handlerPromise = undefined;
      throw error;
    });
  }
  return handlerPromise;
}

module.exports = async function handler(event, context) {
  try {
    const h = await getHandler();
    return await h(event, context);
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'SERVERLESS_BOOTSTRAP_FAILED',
        message: error && error.message ? String(error.message) : String(error),
      }),
    };
  }
};