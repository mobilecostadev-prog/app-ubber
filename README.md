# app-ubber

Aplicativo Uber com três aplicativos: **Passageiro**, **Motorista** e **Administrador**.

## Stack

- **FrontEnd Web:** React (Vite) + TypeScript
- **Mobile:** Expo (React Native) — 3 apps: Passageiro, Motorista, Administrador
- **BackEnd:** Node.js + TypeScript + Express + Prisma ORM
- **Deploy / Banco de dados:** AWS Amplify (hospedagem do frontend web) + banco integrado via Prisma (PostgreSQL)
- **Autenticação:** Login com Gmail via Google OAuth (backend)

## Estrutura

```
app-ubber/
├── amplify.yml                # Build/deploy na AWS Amplify (frontend web)
├── backend/                   # API REST (Node + TS + Express + Prisma)
│   ├── openapi.yaml           # Documentação da API (OpenAPI 3.0)
│   ├── prisma/schema.prisma   # Modelagem de dados
│   └── src/                   # Código da API (inclui rotas de auth com Google)
├── frontend/                  # App Web React (Vite)
│   ├── src/
│   │   ├── pages/             # Passageiro, Motorista, Administrador
│   │   └── services/          # Cliente de API
│   └── ...
├── apps/
│   ├── passenger/             # Expo — app mobile Passageiro
│   ├── driver/                # Expo — app mobile Motorista
│   └── admin/                 # Expo — app mobile Administrador
└── README.md
```

## Começando

### Backend

```bash
cd backend
npm install
npx prisma generate
cp .env.example .env   # edite o DATABASE_URL
npx prisma migrate dev
npm run dev
```

### Frontend (Web)

```bash
cd frontend
npm install
npm run dev
```

### Apps Mobile (Expo)

Cada app está em `apps/<passenger|driver|admin>` e pode ser executado com Expo:

```bash
cd apps/passenger   # ou apps/driver, apps/admin
npm install
npx expo start      # ou npx expo start --android / --ios / --web
```

### Login com Gmail (Google OAuth)

O backend expõe endpoints para autenticar usuários com a Conta do Google (Gmail):

- `GET /api/auth/google` — inicia o fluxo (redireciona para o Google)
- `GET /api/auth/google/callback` — callback após autorização

Para habilitar:

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/) e crie um projeto.
2. Ative a API **Google+ / Google People** e configure a tela de consentimento OAuth.
3. Crie credenciais do tipo **ID do cliente OAuth 2.0** (tipo aplicativo Web).
4. Adicione o URI de redirecionamento autorizado:
   `http://localhost:3000/api/auth/google/callback` (dev) ou sua URL de produção.
5. Copie `backend/.env.example` para `backend/.env` e preencha:
   ```
   GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=seu-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   ```

A documentação completa da API está em `backend/openapi.yaml` (OpenAPI 3.0).

### Deploy na AWS Amplify

Conecte este repositório ao AWS Amplify. O `amplify.yml` builda o frontend web (`frontend/dist`) e publica como site estático. O backend deve ser provisionado separadamente (Ex: ECS/Fargate, EC2 ou Lambda) e sua URL informada em `VITE_API_URL`.

Os apps mobile (Expo) podem ser publicados com EAS Build:

```bash
cd apps/passenger
npx eas build
```

## Modelagem de dados (Prisma)

Confira `backend/prisma/schema.prisma` para as entidades: `User` (passageiro/motorista/admin), `Account` (contas sociais Google), `DriverProfile`, `Vehicle`, `Ride`, `Review` e `Payment`.

---

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>