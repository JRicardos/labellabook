import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: estabelecimentos } = await supabase
    .from('estabelecimentos')
    .select(`
      id,
      nome,
      cidade,
      estabelecimento_categorias (
        categorias_servico ( slug, nome )
      )
    `)
    .order('nome');

  return (
    <div>
      <h1 className="text-2xl font-bold">Estabelecimentos</h1>
      <p className="mt-1 text-neutral-600">Escolha um estabelecimento para agendar</p>
      <ul className="mt-6 space-y-4">
        {(estabelecimentos ?? []).map((e) => (
          <li key={e.id}>
            <Link
              href={`/app/estabelecimentos/${e.id}`}
              className="block rounded-lg border border-neutral-200 bg-white p-4 shadow-sm hover:border-neutral-300"
            >
              <span className="font-medium">{e.nome}</span>
              {e.cidade && <span className="ml-2 text-neutral-500">— {e.cidade}</span>}
              {Array.isArray(e.estabelecimento_categorias) && e.estabelecimento_categorias.length > 0 && (
                <p className="mt-1 text-sm text-neutral-500">
                  {(e.estabelecimento_categorias as { categorias_servico: { nome: string } }[])
                    .map((ec) => (ec.categorias_servico as { nome: string })?.nome)
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {(!estabelecimentos || estabelecimentos.length === 0) && (
        <p className="mt-8 text-neutral-500">Nenhum estabelecimento cadastrado ainda.</p>
      )}
    </div>
  );
}
