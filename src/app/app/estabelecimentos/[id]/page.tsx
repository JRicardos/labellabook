import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export default async function EstabelecimentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: estabelecimento, error } = await supabase
    .from('estabelecimentos')
    .select(`
      id,
      nome,
      endereco,
      cidade,
      estabelecimento_categorias ( categorias_servico ( nome ) )
    `)
    .eq('id', id)
    .single();

  if (error || !estabelecimento) notFound();

  const { data: servicos } = await supabase
    .from('servicos')
    .select('id, nome, duracao_minutos, preco_cents, categorias_servico ( nome )')
    .eq('estabelecimento_id', id)
    .eq('ativo', true);

  const { data: profissionais } = await supabase
    .from('profissionais')
    .select('id, nome')
    .eq('estabelecimento_id', id)
    .eq('ativo', true);

  return (
    <div>
      <Link href="/app" className="text-sm text-neutral-500 hover:underline">← Voltar</Link>
      <h1 className="mt-4 text-2xl font-bold">{estabelecimento.nome}</h1>
      {estabelecimento.cidade && <p className="text-neutral-600">{estabelecimento.cidade}</p>}
      {estabelecimento.endereco && <p className="text-sm text-neutral-500">{estabelecimento.endereco}</p>}
      {Array.isArray((estabelecimento as { estabelecimento_categorias?: unknown[] }).estabelecimento_categorias) && (
        <p className="mt-2 text-sm text-neutral-500">
          {(estabelecimento as { estabelecimento_categorias: { categorias_servico: { nome: string } }[] }).estabelecimento_categorias
            .map((ec) => ec.categorias_servico?.nome)
            .filter(Boolean)
            .join(', ')}
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Serviços</h2>
        <ul className="mt-2 space-y-2">
          {(servicos ?? []).map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
              <span>{s.nome}</span>
              <span className="text-neutral-600">{(s.preco_cents / 100).toFixed(2)} · {s.duracao_minutos} min</span>
              <Link
                href={`/app/estabelecimentos/${id}/agendar?servico=${s.id}`}
                className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-800"
              >
                Agendar
              </Link>
            </li>
          ))}
        </ul>
        {(!servicos || servicos.length === 0) && <p className="text-neutral-500">Nenhum serviço disponível.</p>}
      </section>

      {profissionais && profissionais.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lg font-semibold">Profissionais</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {profissionais.map((p) => (
              <li key={p.id} className="rounded bg-neutral-100 px-3 py-1 text-sm">{p.nome}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
