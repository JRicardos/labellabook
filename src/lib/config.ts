/**
 * Configuração da aplicação LabelBook
 * Nome e identidade conforme plano (Plataforma Estética & Bem-Estar)
 */
export const appConfig = {
  name: 'LabelBook',
  description: 'Marketplace de agendamento e fidelidade para lojistas da área da beleza',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
} as const;
