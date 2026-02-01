import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function DashboardServicosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: servicos } = await supabase
    .from('servicos')
    .select('id, nome, duracao_minutos, preco_cents, categorias_servico ( nome )')
    .eq('estabelecimento_id', estabId)
    .order('nome');

  const { data: categorias } = await supabase.from('categorias_servico').select('id, nome').order('ordem');

  return (
    <div>
      <h1 className="text-2xl font-bold">Serviços</h1>
      <p className="mt-1 text-neutral-600">Gerencie os serviços do estabelecimento</p>
      <ul className="mt-6 space-y-2">
        {(servicos ?? []).map((s) => (
          <li key={s.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
            <span className="font-medium">{s.nome}</span>
            <span className="text-neutral-600">{(s.preco_cents / 100).toFixed(2)} · {s.duracao_minutos} min</span>
            {(s as { categorias_servico?: { nome: string } }).categorias_servico?.nome && (
              <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs">
                {(s as { categorias_servico: { nome: string } }).categorias_servico.nome}
              </span>
            )}
          </li>
        ))}
      </ul>
      {(!servicos || servicos.length === 0) && (
        <p className="mt-8 text-neutral-500">Nenhum serviço cadastrado. Adicione na página do estabelecimento.</p>
      )}
      <Link href="/dashboard/estabelecimento" className="mt-6 inline-block text-sm text-blue-600 hover:underline">
        Configurar estabelecimento e serviços
      </Link>
    </div>
  );
}
