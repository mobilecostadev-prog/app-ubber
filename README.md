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
├── amplify.yml                # Build/deploy na AWS Amplify (3 frontends)
├── backend/                   # API REST (Node + TS + Express + Prisma)
│   ├── openapi.yaml           # Documentação da API (OpenAPI 3.0)
│   ├── prisma/schema.prisma   # Modelagem de dados
│   └── src/                   # Código da API (inclui rotas de auth com Google)
├── frontend/                  # Apps Web React (Vite) — 3 aplicações separadas
│   ├── passenger/             # Frontend Passageiro (URL própria no Amplify)
│   ├── driver/                # Frontend Motorista (URL própria no Amplify)
│   ├── admin/                 # Frontend Administrador (URL própria no Amplify)
│   └── shared/                # Componentes compartilhados entre os 3 apps
│       ├── src/
│       │   ├── Button.tsx
│       │   ├── Input.tsx
│       │   ├── Card.tsx
│       │   ├── Badge.tsx
│       │   ├── Loading.tsx
│       │   └── index.ts
│       └── package.json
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

### Publicação dos apps mobile (Expo)

Cada app mobile está em seu próprio diretório e utiliza o EAS (Expo Application Services) para build e publicação:

- `apps/passenger/` — Ubber Passageiro
- `apps/driver/` — Ubber Motorista
- `apps/admin/` — Ubber Administrador

Cada um possui seu próprio `eas.json` com perfis de build (`development`, `preview`, `production`) e `submit`.

**1. Instalar o EAS CLI**

```bash
npm install -g eas-cli
# ou
npx eas-cli@latest
```

**2. Inicializar o projeto no Expo (uma vez por app)**

```bash
cd apps/passenger   # repita para apps/driver e apps/admin
npx eas init
```

Isso vincula o app à sua conta Expo e cria o projeto no painel da Expo.

**3. Fazer build do app**

```bash
# Build para desenvolvimento (simulador / dispositivo com Expo Go)
npx eas build --profile development

# Build de pré-visualização (distribuição interna)
npx eas build --profile preview

# Build de produção (para lojas de aplicativos)
npx eas build --profile production
```

O Android gera um `.apk` / `.aab` e o iOS gera um `.ipa`.

**4. Enviar para as lojas de aplicativos**

```bash
npx eas submit --platform all   # ou --platform android / --platform ios
```

Antes de enviar, configure:
- **Android:** conta de desenvolvedor no Google Play Console e service account JSON.
- **iOS:** conta no Apple Developer Program, App Store Connect e certificados/distribution profiles.

**5. Publicar atualizações over-the-air (OTA)**

Para enviar atualizações JS sem passar pelas lojas:

```bash
npx expo publish
```

Isso publica uma nova versão do bundle JavaScript para usuários que já têm o app instalado.

**Resumo dos comandos por app**

```bash
cd apps/passenger   # ou apps/driver, apps/admin
npm install
npx expo start          # iniciar localmente (Expo Go)
npx eas build           # build de produção
npx eas submit          # enviar para lojas
```

Os testes de cada app rodam com:

```bash
cd apps/<passenger|driver|admin>
npm install
npx jest
```

## Modelagem de dados (Prisma)

Confira `backend/prisma/schema.prisma` para as entidades: `User` (passageiro/motorista/admin), `Account` (contas sociais Google), `DriverProfile`, `Vehicle`, `Ride`, `Review` e `Payment`.

---

## Referências de Interface e Funcionalidade

Os padrões de UI/UX e funcionalidade dos apps mobile (Passageiro, Motorista, Administrador) foram inspirados e adaptados dos seguintes projetos de referência open-source:

| Projeto | Descrição | URL |
|---------|-----------|-----|
| **hypergalois/UberClone** | App Uber completo em React Native/Expo com Expo Router, NativeWind (Tailwind), autenticação Clerk, mapas, seleção de motorista, pagamento Stripe e histórico de corridas. | https://github.com/hypergalois/UberClone |
| **adrianhajdin/uber** | App Uber em React Native/Expo com Expo Router, NativeWind, autenticação Clerk, Stripe, Google Places Autocomplete, mapas com `react-native-maps`, Zustand para gerenciamento de estado e telas de onboarding, login, cadastro, confirmação e reserva de corrida. | https://github.com/adrianhajdin/uber |

Principais padrões aplicados a partir dessas referências:

- **Onboarding (Welcome):** carousel de 3 slides com fontes PlusJakartaSans, imagens de carros e botão "Get Started"/"Skip".
- **Tela de Login/Cadastro:** formulário com InputField (ícone, label, secureTextEntry), botão principal estilizado, opção "Or" com login social (Google OAuth) e links para cadastro/login alternativo.
- **Home do passageiro:** boas-vindas personalizada, busca de destino com Google Places Autocomplete, mapa de localização atual, lista de corridas recentes com `RideCard`.
- **Fluxo de corrida:** `FindRide` (origem/destino) → `ConfirmRide` (seleção de motorista via `DriverCard` em bottom sheet) → `BookRide` (informações da corrida, preço, tempo, pagamento com Stripe) → confirmação de sucesso.
- **Componentes:** `CustomButton` com variantes (primary, secondary, danger, outline, success), `InputField` com ícone e label, `DriverCard` com foto, nome, avaliação, preço e tempo, `RideCard` com mapa estático, origem/destino, motorista e status de pagamento.
- **Gerenciamento de estado:** Zustand (`useLocationStore` para localização do usuário/destino, `useDriverStore` para motoristas e seleção).
- **Requisições de API:** `fetchAPI` + `useFetch` hook para consumo dos endpoints REST do backend.
- **Mapas:** `react-native-maps` com marcadores de motoristas, destino, polylines de rota e cálculo de tempos/preços via Google Directions API.
- **Pagamentos:** Stripe Payment Sheet via `@stripe/stripe-react-native`, criação de PaymentIntent e ephemeral key no backend.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>