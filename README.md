# LabelBook

Marketplace de agendamento e fidelidade para lojistas da área da beleza (barbearias, salões, manicures, massagem, podologia, maquiagem etc.), conforme plano Nome, Parâmetros e Arquitetura – Plataforma Estética & Bem-Estar.

## Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend/BaaS:** Supabase (Auth, PostgreSQL, Realtime, Storage)
- **PWA:** manifest + meta para instalação; futuramente Capacitor para Apple Store e Play Store

## Pré-requisitos

- Node.js 18+
- Conta Supabase

## Configuração

1. Clone o repositório e instale dependências:

   ```bash
   npm install
   ```

   Se houver conflito de peer dependencies (React/Next), use:

   ```bash
   npm install --legacy-peer-deps
   ```

2. Crie um projeto no [Supabase](https://supabase.com) e execute as migrations:

   ```bash
   npx supabase link --project-ref SEU_PROJECT_REF
   npx supabase db push
   ```

   Ou execute manualmente os arquivos em `supabase/migrations/` no SQL Editor do Supabase (na ordem: `00001_initial_schema.sql`, `00002_seed_categorias.sql`).

3. Copie as variáveis de ambiente:

   ```bash
   cp .env.example .env.local
   ```

   Preencha em `.env.local`:

   - `NEXT_PUBLIC_SUPABASE_URL`: URL do projeto Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon do projeto
   - `SUPABASE_SERVICE_ROLE_KEY`: chave service role (para operações server-side se necessário)
   - `NEXT_PUBLIC_APP_URL`: URL do app (ex.: `http://localhost:3000`)

4. No Supabase Dashboard, em Authentication > URL Configuration, adicione:

   - Site URL: `http://localhost:3000` (ou sua URL de produção)
   - Redirect URLs: `http://localhost:3000/auth/callback`

## Desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Fluxo de uso (Fase 1 – MVP)

1. **Cliente:** Entrar → Onboarding (escolher “Cliente”) → Ver estabelecimentos → Escolher serviço e agendar → Meus agendamentos / Chat.
2. **Lojista:** Entrar → Onboarding (escolher “Lojista” e nome do estabelecimento) → Dashboard (visão geral, agenda, agendamentos manuais, serviços, profissionais, estabelecimento, chat).

## Feature flags

Em `src/lib/feature-flags.ts`:

- **Fase 1 (MVP):** `AGENDAMENTO_CLIENTE`, `AGENDAMENTO_MANUAL_LOJISTA`, `DASHBOARD_BASICO`, `CHAT_INTERNO` (todos `true`).
- **Fase 2:** `CLUBE_ASSINATURA`, `COBRANCA_RECORRENTE` (false).
- **Fase 3:** `WHATSAPP_IA`, `AUTOMACOES_CHURN`, `NOTIFICACOES_IA` (false).

## Estrutura principal

- `src/app/` – Rotas Next.js (App Router)
  - `app/` – App cliente (marketplace, agendamento, chat)
  - `dashboard/` – Painel lojista
  - `login/`, `onboarding/`, `auth/callback/`
- `src/lib/` – Supabase client, config, feature flags
- `supabase/migrations/` – Schema e seed (categorias de serviço)
- `docs/` – Documentação (endpoints e Edge Functions por fase)

## Próximos passos (conforme plano)

1. Fase 2: Clube de assinatura e cobrança recorrente (Stripe).
2. Fase 3: WhatsApp IA, automações de churn, notificações IA.
3. Publicação: PWA + Capacitor para Apple Store e Play Store.
