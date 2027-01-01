import { v } from '../shared/validator';

export const loginSchema = v.defineObject({
  email: v.string().email('E-mail inválido.'),
  password: v.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

export type LoginFormData = typeof loginSchema.Infer;
