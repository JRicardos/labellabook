export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      categorias_servico: {
        Row: { id: string; slug: string; nome: string; ordem: number; created_at: string };
        Insert: { id?: string; slug: string; nome: string; ordem?: number };
        Update: { slug?: string; nome?: string; ordem?: number };
      };
      estabelecimentos: {
        Row: {
          id: string;
          owner_id: string;
          nome: string;
          endereco: string | null;
          cidade: string | null;
          estado: string | null;
          cep: string | null;
          plano: string;
          whatsapp_config: Json | null;
          stripe_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['estabelecimentos']['Row']> & { owner_id: string; nome: string };
        Update: Partial<Database['public']['Tables']['estabelecimentos']['Insert']>;
      };
      profiles: {
        Row: {
          id: string;
          auth_user_id: string;
          role: 'cliente' | 'lojista';
          telefone: string | null;
          preference: 'barbeiro' | 'salao_manicure_estetica' | null;
          estabelecimento_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: { auth_user_id: string; role: 'cliente' | 'lojista'; telefone?: string; preference?: string; estabelecimento_id?: string };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      profissionais: {
        Row: { id: string; estabelecimento_id: string; nome: string; ativo: boolean; created_at: string; updated_at: string };
        Insert: { estabelecimento_id: string; nome: string; ativo?: boolean };
        Update: { nome?: string; ativo?: boolean };
      };
      servicos: {
        Row: {
          id: string;
          estabelecimento_id: string;
          categoria_id: string;
          nome: string;
          duracao_minutos: number;
          preco_cents: number;
          ativo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: { estabelecimento_id: string; categoria_id: string; nome: string; duracao_minutos: number; preco_cents: number; ativo?: boolean };
        Update: Partial<Database['public']['Tables']['servicos']['Insert']>;
      };
      agendamentos: {
        Row: {
          id: string;
          estabelecimento_id: string;
          servico_id: string;
          profissional_id: string;
          cliente_id: string;
          slot_inicio: string;
          slot_fim: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          estabelecimento_id: string;
          servico_id: string;
          profissional_id: string;
          cliente_id: string;
          slot_inicio: string;
          slot_fim: string;
          status?: string;
        };
        Update: { status?: string };
      };
      mensagens: {
        Row: { id: string; estabelecimento_id: string; cliente_id: string; enviado_por: string; conteudo: string; lida: boolean; created_at: string };
        Insert: { estabelecimento_id: string; cliente_id: string; enviado_por: 'cliente' | 'estabelecimento'; conteudo: string; lida?: boolean };
        Update: { lida?: boolean };
      };
    };
  };
}
