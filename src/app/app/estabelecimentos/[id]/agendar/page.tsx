import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import AgendarForm from './AgendarForm';

export default async function AgendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ servico?: string }>;
}) {
  const { id: estabelecimentoId } = await params;
  const { servico: servicoId } = await searchParams;
  const supabase = await createClient();
  const { data: estabelecimento } = await supabase
    .from('estabelecimentos')
    .select('id, nome')
    .eq('id', estabelecimentoId)
    .single();
  if (!estabelecimento) notFound();

  const { data: servicos } = await supabase
    .from('servicos')
    .select('id, nome, duracao_minutos, preco_cents')
    .eq('estabelecimento_id', estabelecimentoId)
    .eq('ativo', true);

  const { data: profissionais } = await supabase
    .from('profissionais')
    .select('id, nome')
    .eq('estabelecimento_id', estabelecimentoId)
    .eq('ativo', true);

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('auth_user_id', (await supabase.auth.getUser()).data.user?.id ?? '')
    .single();

  return (
    <div>
      <Link href={`/app/estabelecimentos/${estabelecimentoId}`} className="text-sm text-neutral-500 hover:underline">← Voltar</Link>
      <h1 className="mt-4 text-2xl font-bold">Agendar — {estabelecimento.nome}</h1>
      <AgendarForm
        estabelecimentoId={estabelecimentoId}
        servicos={servicos ?? []}
        profissionais={profissionais ?? []}
        clienteId={profile?.id ?? ''}
        servicoIdPreSelected={servicoId ?? undefined}
      />
    </div>
  );
}
