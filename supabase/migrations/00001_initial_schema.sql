-- LabelBook: schema inicial conforme plano (marketplace, categorias, agendamento, chat)
-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========== CATEGORIAS DE SERVIÇO (taxonomia do marketplace) ==========
CREATE TABLE categorias_servico (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  "ordem" INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_categorias_servico_slug ON categorias_servico(slug);
CREATE INDEX idx_categorias_servico_ordem ON categorias_servico("ordem");

-- ========== ESTABELECIMENTOS (lojistas / tenants) ==========
CREATE TABLE estabelecimentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,
  cep TEXT,
  plano TEXT DEFAULT 'basico',
  whatsapp_config JSONB,
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_estabelecimentos_owner ON estabelecimentos(owner_id);
CREATE INDEX idx_estabelecimentos_cidade ON estabelecimentos(cidade);
CREATE INDEX idx_estabelecimentos_plano ON estabelecimentos(plano);

-- N:N estabelecimento <-> categorias de atuação
CREATE TABLE estabelecimento_categorias (
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL REFERENCES categorias_servico(id) ON DELETE CASCADE,
  PRIMARY KEY (estabelecimento_id, categoria_id)
);

CREATE INDEX idx_estab_cat_estab ON estabelecimento_categorias(estabelecimento_id);
CREATE INDEX idx_estab_cat_cat ON estabelecimento_categorias(categoria_id);

-- ========== PERFIS (clientes e lojistas) ==========
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('cliente', 'lojista')),
  telefone TEXT,
  preference TEXT CHECK (preference IN ('barbeiro', 'salao_manicure_estetica')),
  estabelecimento_id UUID REFERENCES estabelecimentos(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_profiles_auth ON profiles(auth_user_id);
CREATE INDEX idx_profiles_estabelecimento ON profiles(estabelecimento_id);
CREATE INDEX idx_profiles_preference ON profiles(preference);

-- ========== PROFISSIONAIS ==========
CREATE TABLE profissionais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_profissionais_estab ON profissionais(estabelecimento_id);

-- ========== SERVIÇOS ==========
CREATE TABLE servicos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL REFERENCES categorias_servico(id) ON DELETE RESTRICT,
  nome TEXT NOT NULL,
  duracao_minutos INT NOT NULL,
  preco_cents INT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_servicos_estab ON servicos(estabelecimento_id);
CREATE INDEX idx_servicos_categoria ON servicos(categoria_id);

-- N:N profissional pode realizar vários serviços
CREATE TABLE profissional_servicos (
  profissional_id UUID NOT NULL REFERENCES profissionais(id) ON DELETE CASCADE,
  servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE CASCADE,
  PRIMARY KEY (profissional_id, servico_id)
);

CREATE INDEX idx_prof_serv_prof ON profissional_servicos(profissional_id);
CREATE INDEX idx_prof_serv_serv ON profissional_servicos(servico_id);

-- ========== AGENDAMENTOS ==========
CREATE TABLE agendamentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE RESTRICT,
  profissional_id UUID NOT NULL REFERENCES profissionais(id) ON DELETE RESTRICT,
  cliente_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  slot_inicio TIMESTAMPTZ NOT NULL,
  slot_fim TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmado' CHECK (status IN ('pendente', 'confirmado', 'realizado', 'cancelado', 'no_show')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profissional_id, slot_inicio)
);

CREATE INDEX idx_agendamentos_estab ON agendamentos(estabelecimento_id);
CREATE INDEX idx_agendamentos_profissional ON agendamentos(profissional_id);
CREATE INDEX idx_agendamentos_cliente ON agendamentos(cliente_id);
CREATE INDEX idx_agendamentos_slot ON agendamentos(slot_inicio, slot_fim);

-- ========== PLANOS DE ASSINATURA (Clube) - Fase 2 ==========
CREATE TABLE planos_assinatura (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  preco_cents INT NOT NULL,
  ciclo TEXT NOT NULL CHECK (ciclo IN ('mensal', 'quinzenal')),
  stripe_price_id TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_planos_estab ON planos_assinatura(estabelecimento_id);

-- ========== ASSINATURAS DO CLIENTE - Fase 2 ==========
CREATE TABLE assinaturas_cliente (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plano_id UUID NOT NULL REFERENCES planos_assinatura(id) ON DELETE RESTRICT,
  cliente_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa', 'cancelada', 'suspensa')),
  proximo_ciclo DATE,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_assinaturas_cliente ON assinaturas_cliente(cliente_id);
CREATE INDEX idx_assinaturas_estab ON assinaturas_cliente(estabelecimento_id);

-- ========== CHAT (mensagens cliente <-> estabelecimento) ==========
CREATE TABLE mensagens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estabelecimento_id UUID NOT NULL REFERENCES estabelecimentos(id) ON DELETE CASCADE,
  cliente_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  enviado_por TEXT NOT NULL CHECK (enviado_por IN ('cliente', 'estabelecimento')),
  conteudo TEXT NOT NULL,
  lida BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_mensagens_estab_cliente ON mensagens(estabelecimento_id, cliente_id);
CREATE INDEX idx_mensagens_created ON mensagens(created_at);

-- ========== RLS (Row Level Security) ==========
ALTER TABLE categorias_servico ENABLE ROW LEVEL SECURITY;
ALTER TABLE estabelecimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE estabelecimento_categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profissionais ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profissional_servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE planos_assinatura ENABLE ROW LEVEL SECURITY;
ALTER TABLE assinaturas_cliente ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensagens ENABLE ROW LEVEL SECURITY;

-- Categorias: leitura pública
CREATE POLICY "Categorias são públicas para leitura"
  ON categorias_servico FOR SELECT USING (true);

-- Estabelecimentos: leitura pública para listagem marketplace; escrita só owner
CREATE POLICY "Estabelecimentos leitura pública"
  ON estabelecimentos FOR SELECT USING (true);
CREATE POLICY "Estabelecimentos escrita owner"
  ON estabelecimentos FOR ALL USING (auth.uid() = owner_id);

-- Estabelecimento_categorias: leitura pública; escrita via estabelecimento owner
CREATE POLICY "Estab categorias leitura"
  ON estabelecimento_categorias FOR SELECT USING (true);
CREATE POLICY "Estab categorias escrita"
  ON estabelecimento_categorias FOR ALL
  USING (
    EXISTS (SELECT 1 FROM estabelecimentos e WHERE e.id = estabelecimento_id AND e.owner_id = auth.uid())
  );

-- Profiles: usuário vê/edita próprio; lojista vê clientes que interagiram
CREATE POLICY "Profiles próprio"
  ON profiles FOR ALL USING (auth.uid() = auth_user_id);
CREATE POLICY "Profiles lojista vê clientes"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM estabelecimentos e WHERE e.id = profiles.estabelecimento_id AND e.owner_id = auth.uid())
    OR auth.uid() = auth_user_id
  );

-- Profissionais: leitura pública por estabelecimento; escrita owner
CREATE POLICY "Profissionais leitura"
  ON profissionais FOR SELECT USING (true);
CREATE POLICY "Profissionais escrita owner"
  ON profissionais FOR ALL
  USING (EXISTS (SELECT 1 FROM estabelecimentos e WHERE e.id = profissionais.estabelecimento_id AND e.owner_id = auth.uid()));

-- Serviços: leitura pública; escrita owner
CREATE POLICY "Servicos leitura"
  ON servicos FOR SELECT USING (true);
CREATE POLICY "Servicos escrita owner"
  ON servicos FOR ALL
  USING (EXISTS (SELECT 1 FROM estabelecimentos e WHERE e.id = servicos.estabelecimento_id AND e.owner_id = auth.uid()));

-- Profissional_servicos: mesmo critério
CREATE POLICY "Prof servicos leitura"
  ON profissional_servicos FOR SELECT USING (true);
CREATE POLICY "Prof servicos escrita"
  ON profissional_servicos FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profissionais p JOIN estabelecimentos e ON e.id = p.estabelecimento_id
            WHERE p.id = profissional_servicos.profissional_id AND e.owner_id = auth.uid())
  );

-- Agendamentos: cliente vê os seus; lojista vê os do estabelecimento
CREATE POLICY "Agendamentos cliente"
  ON agendamentos FOR SELECT
  USING (
    cliente_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
  );
CREATE POLICY "Agendamentos cliente insert"
  ON agendamentos FOR INSERT
  WITH CHECK (
    cliente_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
  );
CREATE POLICY "Agendamentos lojista"
  ON agendamentos FOR ALL
  USING (
    estabelecimento_id IN (SELECT id FROM estabelecimentos WHERE owner_id = auth.uid())
  );

-- Planos e assinaturas: leitura onde aplicável; escrita owner
CREATE POLICY "Planos leitura"
  ON planos_assinatura FOR SELECT USING (true);
CREATE POLICY "Planos escrita owner"
  ON planos_assinatura FOR ALL
  USING (EXISTS (SELECT 1 FROM estabelecimentos e WHERE e.id = planos_assinatura.estabelecimento_id AND e.owner_id = auth.uid()));

CREATE POLICY "Assinaturas cliente"
  ON assinaturas_cliente FOR SELECT
  USING (cliente_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()));
CREATE POLICY "Assinaturas lojista"
  ON assinaturas_cliente FOR ALL
  USING (estabelecimento_id IN (SELECT id FROM estabelecimentos WHERE owner_id = auth.uid()));

-- Mensagens: cliente vê conversa com estabelecimento; lojista vê conversas do estabelecimento
CREATE POLICY "Mensagens participante"
  ON mensagens FOR ALL
  USING (
    cliente_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR estabelecimento_id IN (SELECT id FROM estabelecimentos WHERE owner_id = auth.uid())
  );

-- Trigger updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER estabelecimentos_updated_at BEFORE UPDATE ON estabelecimentos FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER profissionais_updated_at BEFORE UPDATE ON profissionais FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER servicos_updated_at BEFORE UPDATE ON servicos FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER agendamentos_updated_at BEFORE UPDATE ON agendamentos FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER planos_updated_at BEFORE UPDATE ON planos_assinatura FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER assinaturas_updated_at BEFORE UPDATE ON assinaturas_cliente FOR EACH ROW EXECUTE FUNCTION set_updated_at();
