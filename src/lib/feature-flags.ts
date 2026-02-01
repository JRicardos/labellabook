/**
 * Feature flags por fase do roadmap (plano 2.3)
 * Fase 1 (MVP): agendamento, dashboard, chat
 * Fase 2: clube assinatura, cobrança recorrente
 * Fase 3: WhatsApp IA, automações churn, notificações IA
 */
export const FEATURE_FLAGS = {
  AGENDAMENTO_CLIENTE: true,
  AGENDAMENTO_MANUAL_LOJISTA: true,
  DASHBOARD_BASICO: true,
  CHAT_INTERNO: true,
  CLUBE_ASSINATURA: false,
  COBRANCA_RECORRENTE: false,
  WHATSAPP_IA: false,
  AUTOMACOES_CHURN: false,
  NOTIFICACOES_IA: false,
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return FEATURE_FLAGS[flag] === true;
}
