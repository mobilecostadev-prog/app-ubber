# AWS Amplify Gen 2 Backend

Este diretório contém os recursos de backend do AWS Amplify Gen 2 (TypeScript code-first).

## Recursos

- **auth** (`amplify/auth/resource.ts`): Amazon Cognito com login por e-mail.
- **backend** (`amplify/backend.ts`): Definição do backend via `defineBackend`, incluindo auth e a função Lambda `ubber-api` que hospeda o servidor Express existente (`backend/src/lambda.ts`).

## Backend Express existente

O servidor Express original (Node + Prisma + PostgreSQL) continua disponível em `backend/src/` e é implantado via `amplify.yml` (Amplify Gen 1 / console) ou Vercel (`backend/vercel.json`).

O handler serverless já está exportado em `backend/src/index.ts` (via `serverless-http`) e é reutilizado por `amplify/backend.ts` através de `defineFunction`.

## Passos para completar a configuração do Gen 2

### 1. Provisionar o backend (Cognito + função Lambda)

```bash
# Na raiz do repositório
cd d:\dev\git\mobilecosta\app-ubber
npm install
npx ampx sandbox
```

O comando `npx ampx sandbox` provisiona os recursos definidos em `amplify/` (auth via Cognito e a função Lambda) na sua conta AWS e gera o arquivo `amplify_outputs.json`.

### 2. Configurar os frontends

Cada frontend (`frontend/admin`, `frontend/driver`, `frontend/passenger`) contém um arquivo `src/amplifyconfiguration.json` com placeholders:

```json
{
  "Auth": {
    "Cognito": {
      "UserPoolId": "__REPLACE_WITH_USER_POOL_ID__",
      "UserPoolClientId": "__REPLACE_WITH_USER_POOL_CLIENT_ID__",
      "region": "us-east-1",
      "authenticationFlowType": "USER_PASSWORD_AUTH"
    }
  }
}
```

Após rodar `npx ampx sandbox` (ou fazer o deploy no Amplify Console), substitua os placeholders pelos valores reais do User Pool Cognito (disponíveis no `amplify_outputs.json` gerado ou no console da AWS).

Alternativamente, você pode importar diretamente o `amplify_outputs.json` no `main.tsx`:

```ts
import amplify_outputs from '../amplify_outputs.json';
Amplify.configure(amplify_outputs);
```

### 3. Variáveis de ambiente

Configure no console do Amplify (backend / função Lambda):
- `DATABASE_URL` — conexão PostgreSQL (RDS/Aurora/Neon/Supabase)
- `JWT_SECRET` — chave secreta JWT usada pelo backend Express
- `PORT`, `JWT_EXPIRES_IN`

Para os frontends (admin, driver, passenger), defina no Amplify Hosting / Vercel:
- `VITE_API_URL` — URL da API backend (ex.: `https://api.ubber.com`)

> **Segurança:** não commite arquivos `.env` nem credenciais (`DATABASE_URL`, `JWT_SECRET`). Eles são gitignored.

### 4. Build e deploy

O `amplify.yml` na raiz configura o build do frontend admin para o Amplify Hosting (Gen 2):

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - cd frontend/admin && npm ci
    build:
      commands:
        - npm run build
        - cd .. && npx ampx generate
  artifacts:
    baseDirectory: frontend/admin/dist
    files:
      - '**/*'
  cache:
    paths:
      - frontend/admin/node_modules/**/*
```

Para os frontends driver e passenger, crie `amplify.yml` separados ou hospede-os como apps independentes no Amplify Console/Vercel, definindo `VITE_API_URL` em cada um.

## Testes locais

```bash
# Backend
cd backend && npm run dev

# Frontend admin
cd frontend/admin && npm run dev

# Frontend driver
cd frontend/driver && npm run dev

# Frontend passenger
cd frontend/passenger && npm run dev
```

## Notas

- O login dos frontends agora usa `aws-amplify/auth` (`signIn`, `fetchAuthSession`, `getCurrentUser`, `fetchUserAttributes`, `signOut`) integrado ao Cognito via Amplify Gen 2.
- O token de acesso do Cognito (`accessToken`) é enviado como `Bearer` nas chamadas ao backend Express via `apiRequest`.
- O backend Express continua validando seu próprio JWT. Para uma integração completa com Cognito, configure o middleware de auth do Express para validar tokens emitidos pelo User Pool.
