import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true },
  });
  res.json(users);
});

router.post('/', async (req, res) => {
  const { email, password, name, phone, role } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: 'email, password e name são obrigatórios' });
    return;
  }
  try {
    const user = await prisma.user.create({
      data: { email, password, name, phone, role },
      select: { id: true, email: true, name: true, phone: true, role: true },
    });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: 'Erro ao criar usuário' });
  }
});

router.get('/:id', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });
  if (!user) {
    res.status(404).json({ error: 'Usuário não encontrado' });
    return;
  }
  res.json(user);
});

export default router;