import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

const router = Router();
const prisma = new PrismaClient();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback';

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  // eslint-disable-next-line no-console
  console.warn('AVISO: GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET não configurados. Login com Gmail estará indisponível.');
}

/**
 * Inicia o fluxo de autenticação com o Google (Gmail).
 * Redireciona o usuário para a tela de consentimento do Google.
 */
router.get('/google', (_req, res) => {
  if (!GOOGLE_CLIENT_ID) {
    res.status(500).json({ error: 'Google OAuth não configurado no servidor' });
    return;
  }

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

/**
 * Callback do Google após o usuário autorizar o acesso.
 * Troca o código de autorização por tokens, busca o perfil do Google
 * e cria ou vincula a conta ao usuário local.
 */
router.get('/google/callback', async (req, res) => {
  const code = req.query.code as string | undefined;
  const error = req.query.error as string | undefined;

  if (error) {
    res.status(400).json({ error: `Erro do Google: ${error}` });
    return;
  }
  if (!code || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    res.status(400).json({ error: 'Código de autorização ou credenciais do Google ausentes' });
    return;
  }

  try {
    // 1) Troca o código por access_token / refresh_token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      const body = await tokenRes.text();
      res.status(400).json({ error: 'Falha ao trocar código por token', details: body });
      return;
    }

    const tokens = (await tokenRes.json()) as GoogleTokenResponse;
    const accessToken = tokens.access_token;
    const refreshToken = tokens.refresh_token;
    const expiresIn = Number(tokens.expires_in);
    const expiresAt = expiresIn ? Math.floor(Date.now() / 1000) + expiresIn : undefined;

    // 2) Busca o perfil do usuário no Google
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      res.status(400).json({ error: 'Falha ao obter perfil do Google' });
      return;
    }

    const profile = (await profileRes.json()) as GoogleUserInfo;
    const googleId = profile.id;
    const email = profile.email;
    const name = profile.name;
    const picture = profile.picture;

    if (!email) {
      res.status(400).json({ error: 'O Google não retornou um e-mail para a conta' });
      return;
    }

    // 3) Vincula ou cria o usuário local
    let account = await prisma.account.findUnique({
      where: { provider_providerAccountId: { provider: 'google', providerAccountId: googleId } },
      include: { user: true },
    });

    if (!account) {
      let user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email,
            name,
            password: '', // usuário social, sem senha local
            phone: undefined,
          },
        });
      }

      account = await prisma.account.create({
        data: {
          userId: user.id,
          provider: 'google',
          providerAccountId: googleId,
          accessToken,
          refreshToken,
          expiresAt,
        },
        include: { user: true },
      });
      user = account.user;
    } else {
      // Atualiza tokens da sessão existente
      account = await prisma.account.update({
        where: { id: account.id },
        data: { accessToken, ...(refreshToken ? { refreshToken } : {}), ...(expiresAt ? { expiresAt } : {}) },
        include: { user: true },
      });
    }

    res.json({
      user: {
        id: account.user.id,
        email: account.user.email,
        name: account.user.name,
        phone: account.user.phone,
        role: account.user.role,
      },
      provider: 'google',
      accessToken,
      ...(refreshToken ? { refreshToken } : {}),
      ...(expiresAt ? { expiresAt } : {}),
      picture,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Erro no callback do Google OAuth:', err);
    res.status(500).json({ error: 'Erro interno na autenticação com Gmail' });
  }
});

export default router;