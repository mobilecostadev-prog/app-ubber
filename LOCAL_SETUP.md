# Execução Local — Ubber Admin

Este guia explica como rodar o backend e o frontend admin localmente, com PostgreSQL via Docker.

---

## Pré-requisitos

- Node.js >= 20
- Docker Desktop (para o PostgreSQL)
- npm

---

## 1. Subir o banco de dados PostgreSQL (Docker)

Na raiz do projeto:

```bash
docker-compose up -d
```

Isso inicia:
- **PostgreSQL** na porta `5432` (usuário: `user`, senha: `password`, banco: `ubber`)
- **pgAdmin** na porta `5050` (opcional, para gerenciamento visual do banco)

Verifique se está rodando:

```bash
docker-compose ps
```

---

## 2. Configurar o backend

O arquivo `backend/.env` já está configurado para localhost:

```
DATABASE_URL="postgresql://user:password@localhost:5432/ubber?schema=public"
PORT=3000
JWT_SECRET="change-me-in-production"
```

Instale as dependências e rode as migrations:

```bash
cd backend
npm ci
npx prisma migrate deploy
npx prisma generate
```

Opcional: popular o banco com dados de teste:

```bash
npm run prisma:seed
```

Inicie o backend:

```bash
npm run dev
```

O backend ficará disponível em: **http://localhost:3000**
Health check: **http://localhost:3000/health**

---

## 3. Configurar o frontend admin

O arquivo `frontend/admin/.env.development` já está configurado:

```
VITE_API_URL=http://localhost:3000/api
```

O `vite.config.ts` já tem proxy `/api` → `http://localhost:3000`, então em desenvolvimento as chamadas vão direto para o backend local.

Instale e inicie:

```bash
cd frontend/admin
npm ci
npm run dev
```

O frontend admin ficará disponível em: **http://localhost:5175**

---

## 4. Credenciais de acesso (após rodar o seed)

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Administrador | admin@ubber.com | admin123 |
| Passageiro | joao.silva@email.com | senha123 |
| Motorista | carlos.motorista@email.com | senha123 |

> **Nota:** O login do admin atualmente usa mock auth (qualquer e-mail/senha funciona na tela de login). Em produção, conectar à API real de autenticação do backend.

---

## 5. URLs locais

| Serviço | URL |
|---------|-----|
| Backend (API) | http://localhost:3000 |
| Health Check | http://localhost:3000/health |
| Frontend Admin | http://localhost:5175 |
| pgAdmin (opcional) | http://localhost:5050 |

---

## 6. Estrutura de pastas criada/modificada

- `docker-compose.yml` — PostgreSQL + pgAdmin via Docker
- `backend/prisma/seed.ts` — Script de seed para popular o banco
- `frontend/admin/.env.development` — Variáveis de ambiente para desenvolvimento local

---

## 7. Comandos rápidos

```bash
# Raiz do projeto
docker-compose up -d          # sobe o banco
docker-compose down           # para o banco

# Backend
cd backend && npm ci && npx prisma migrate deploy && npm run dev

# Frontend admin
cd frontend/admin && npm ci && npm run dev
```
