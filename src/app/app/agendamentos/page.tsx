import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function AgendamentosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('id').eq('auth_user_id', user.id).single();
  if (!profile) return <p className="text-neutral-500">Perfil não encontrado.</p>;

  const { data: agendamentos } = await supabase
    .from('agendamentos')
    .select(`
      id,
      slot_inicio,
      slot_fim,
      status,
      servicos ( nome, duracao_minutos, preco_cents ),
      profissionais ( nome ),
      estabelecimentos ( id, nome )
    `)
    .eq('cliente_id', profile.id)
    .order('slot_inicio', { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold">Meus agendamentos</h1>
      <ul className="mt-6 space-y-4">
        {(agendamentos ?? []).map((a) => {
          const estab = a.estabelecimentos as { id: string; nome: string } | null;
          const serv = a.servicos as { nome: string; duracao_minutos: number; preco_cents: number } | null;
          const prof = a.profissionais as { nome: string } | null;
          const inicio = a.slot_inicio ? new Date(a.slot_inicio) : null;
          return (
            <li key={a.id} className="rounded-lg border border-neutral-200 p-4">
              <p className="font-medium">{estab?.nome ?? 'Estabelecimento'}</p>
              <p className="text-sm text-neutral-600">{serv?.nome ?? 'Serviço'} · {prof?.nome ?? 'Profissional'}</p>
              {inicio && (
                <p className="text-sm text-neutral-500">
                  {inicio.toLocaleDateString('pt-BR')} às {inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
              <span className="mt-2 inline-block rounded bg-neutral-100 px-2 py-0.5 text-xs">{a.status}</span>
              {estab?.id && (
                <Link href={`/app/estabelecimentos/${estab.id}`} className="ml-2 text-sm text-blue-600 hover:underline">Ver estabelecimento</Link>
              )}
            </li>
          );
        })}
      </ul>
      {(!agendamentos || agendamentos.length === 0) && (
        <p className="mt-8 text-neutral-500">Você ainda não tem agendamentos.</p>
      )}
    </div>
  );
}
