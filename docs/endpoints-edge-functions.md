# LabelBook – Endpoints e Edge Functions por fase

Conforme plano (MVP → Recorrência → IA).

---

## Fase 1 (MVP)

### App Cliente (Next.js – rotas `/app/*`)

| Recurso | Método | Descrição |
|--------|--------|-----------|
| `/app` | GET | Home / listagem do marketplace (estabelecimentos por categoria) |
| `/app/estabelecimentos` | GET | Listagem com filtros (categoria, localização) |
| `/app/estabelecimentos/[id]` | GET | Detalhe do estabelecimento, serviços, profissionais |
| `/app/estabelecimentos/[id]/agendar` | GET/POST | Escolher serviço, profissional, slot e criar agendamento |
| `/app/agendamentos` | GET | Meus agendamentos |
| `/app/chat` | GET | Lista de conversas com estabelecimentos |
| `/app/chat/[estabelecimentoId]` | GET/POST | Chat com um estabelecimento |
| `/app/configuracoes` | GET/PUT | Preferência (barbeiro vs salão/manicure), perfil |

### Dashboard Lojista (Next.js – rotas `/dashboard/*`)

| Recurso | Método | Descrição |
|--------|--------|-----------|
| `/dashboard` | GET | Visão geral (agenda do dia, resumo) |
| `/dashboard/agenda` | GET | Agenda diária/semanal |
| `/dashboard/agendamentos` | GET/POST/PATCH | Listar e criar/editar agendamentos manualmente |
| `/dashboard/servicos` | GET/POST/PATCH/DELETE | CRUD de serviços |
| `/dashboard/profissionais` | GET/POST/PATCH/DELETE | CRUD de profissionais |
| `/dashboard/estabelecimento` | GET/PUT | Dados do estabelecimento e categorias de atuação |
| `/dashboard/chat` | GET | Conversas com clientes |
| `/dashboard/chat/[clienteId]` | GET/POST | Chat com um cliente |

### Supabase (uso direto no front com RLS)

- **Auth:** `signInWithOAuth`, `signInWithOtp`, `signOut`
- **Tabelas:** `categorias_servico`, `estabelecimentos`, `estabelecimento_categorias`, `profiles`, `profissionais`, `servicos`, `profissional_servicos`, `agendamentos`, `mensagens` (leitura/escrita conforme RLS)

### Edge Functions (Fase 1 – opcional)

| Nome | Trigger | Descrição |
|------|---------|-----------|
| (nenhuma obrigatória) | - | Lógica de agendamento e chat pode ficar no client + RLS; Edge pode ser usada para notificações push ou webhooks futuros |

---

## Fase 2 (Recorrência)

### App Cliente

| Recurso | Método | Descrição |
|--------|--------|-----------|
| `/app/clube` | GET | Planos de assinatura do estabelecimento |
| `/app/clube/aderir` | POST | Iniciar assinatura (redirect Stripe Checkout) |
| `/app/assinaturas` | GET | Minhas assinaturas |
| `/app/assinaturas/[id]/cancelar` | POST | Cancelar assinatura (Stripe Portal ou Edge) |

### Dashboard Lojista

| Recurso | Método | Descrição |
|--------|--------|-----------|
| `/dashboard/planos` | GET/POST/PATCH | CRUD de planos de assinatura (Clube) |
| `/dashboard/assinaturas` | GET | Assinaturas ativas dos clientes |

### Edge Functions (Fase 2)

| Nome | Trigger | Descrição |
|------|---------|-----------|
| `stripe-webhook` | Stripe Webhook | Recebe `checkout.session.completed`, `customer.subscription.updated/deleted`; atualiza `assinaturas_cliente` e status de pagamento |
| `create-checkout-session` | POST (server) | Cria sessão Stripe Checkout para assinatura; chamada a partir do app após escolha do plano |
| `create-portal-session` | POST (server) | Cria sessão Stripe Customer Portal (gerenciar/cancelar assinatura) |

---

## Fase 3 (IA e WhatsApp)

### Edge Functions (Fase 3)

| Nome | Trigger | Descrição |
|------|---------|-----------|
| `whatsapp-webhook` | WhatsApp Cloud API / Evolution API | Recebe mensagens; orquestra IA para triagem e verificação de agenda |
| `whatsapp-send` | Chamada interna | Envia resposta ou link do app (conversão para o app) |
| `ia-triagem` | Chamada interna (a partir de whatsapp-webhook) | Usa GPT-4o-mini para detectar intenção (agendamento, dúvida) e gerar resposta; tempo &lt; 3s |
| `notificacoes-ia` | Cron ou evento | Push notifications personalizadas baseadas em comportamento (ex.: cliente em risco de churn) |

### Endpoints adicionais (Dashboard)

| Recurso | Método | Descrição |
|--------|--------|-----------|
| `/dashboard/crm` | GET | Lista de clientes que não retornam há X dias (parâmetro configurável) |
| `/dashboard/crm/[clienteId]/convidar` | POST | Disparar convite via IA (WhatsApp ou push) |

---

## Resumo por camada

- **Frontend (Next.js):** Todas as rotas acima; autenticação e chamadas ao Supabase (e, quando necessário, às Edge Functions via `fetch`).
- **Supabase:** Auth, DB (PostgreSQL + RLS), Realtime (opcional para agenda ao vivo), Storage.
- **Edge Functions (Deno/TypeScript):** Webhooks Stripe e WhatsApp; orquestração IA; criação de sessões Stripe.
