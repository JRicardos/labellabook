import { createClient } from '@/lib/supabase/server';
import EstabelecimentoForm from './EstabelecimentoForm';

export default async function DashboardEstabelecimentoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: estabelecimento } = await supabase
    .from('estabelecimentos')
    .select('id, nome, endereco, cidade, estado, cep')
    .eq('id', estabId)
    .single();

  const { data: categorias } = await supabase.from('categorias_servico').select('id, nome, slug').order('ordem');
  const { data: estabCategorias } = await supabase
    .from('estabelecimento_categorias')
    .select('categoria_id')
    .eq('estabelecimento_id', estabId);
  const categoriaIds = (estabCategorias ?? []).map((ec) => ec.categoria_id);

  const { data: servicos } = await supabase
    .from('servicos')
    .select('id, nome, duracao_minutos, preco_cents, categoria_id')
    .eq('estabelecimento_id', estabId);
  const { data: profissionais } = await supabase
    .from('profissionais')
    .select('id, nome, ativo')
    .eq('estabelecimento_id', estabId);

  return (
    <div>
      <h1 className="text-2xl font-bold">Estabelecimento</h1>
      <p className="mt-1 text-neutral-600">Dados do estabelecimento, categorias, serviços e profissionais</p>
      <EstabelecimentoForm
        estabelecimento={estabelecimento ?? null}
        categorias={categorias ?? []}
        categoriaIds={categoriaIds}
        servicos={servicos ?? []}
        profissionais={profissionais ?? []}
      />
    </div>
  );
}
