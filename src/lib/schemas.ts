import { z } from 'zod';

/** Mesma regra do backend: 8 a 72 caracteres, com letras e números. */
export const passwordSchema = z
  .string()
  .min(8, 'Use pelo menos 8 caracteres.')
  .max(72, 'Use no máximo 72 caracteres.')
  .refine((v) => /\p{L}/u.test(v) && /\d/.test(v), 'Use letras e números.');

export const emailSchema = z.string().trim().min(1, 'Informe o e-mail.').email('E-mail inválido.');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Informe seu nome.')
  .max(120, 'Use no máximo 120 caracteres.');
