import { createClient } from '@/lib/supabase/server';
import AgendamentoManualForm from './AgendamentoManualForm';

export default async function DashboardAgendamentosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: agendamentos } = await supabase
    .from('agendamentos')
    .select(`
      id,
      slot_inicio,
      slot_fim,
      status,
      servicos ( nome ),
      profissionais ( nome )
    `)
    .eq('estabelecimento_id', estabId)
    .order('slot_inicio', { ascending: false })
    .limit(30);

  const { data: servicos } = await supabase.from('servicos').select('id, nome, duracao_minutos').eq('estabelecimento_id', estabId).eq('ativo', true);
  const { data: profissionais } = await supabase.from('profissionais').select('id, nome').eq('estabelecimento_id', estabId).eq('ativo', true);
  const { data: clientes } = await supabase.from('profiles').select('id').eq('role', 'cliente');

  return (
    <div>
      <h1 className="text-2xl font-bold">Agendamentos</h1>
      <p className="mt-1 text-neutral-600">Criar agendamento manual (lojista)</p>
      <AgendamentoManualForm
        estabelecimentoId={estabId}
        servicos={servicos ?? []}
        profissionais={profissionais ?? []}
        clientes={clientes ?? []}
      />
      <h2 className="mt-8 text-lg font-semibold">Últimos agendamentos</h2>
      <ul className="mt-4 space-y-2">
        {(agendamentos ?? []).map((a) => {
          const serv = a.servicos as { nome: string } | null;
          const prof = a.profissionais as { nome: string } | null;
          const inicio = a.slot_inicio ? new Date(a.slot_inicio) : null;
          return (
            <li key={a.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
              <span>{inicio?.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span>{serv?.nome ?? '—'} · {prof?.nome ?? '—'}</span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs">{a.status}</span>
            </li>
          );
        })}
      </ul>
      {(!agendamentos || agendamentos.length === 0) && (
        <p className="mt-4 text-neutral-500">Nenhum agendamento.</p>
      )}
    </div>
  );
}
