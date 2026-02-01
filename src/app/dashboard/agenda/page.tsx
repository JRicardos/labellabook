import { createClient } from '@/lib/supabase/server';

export default async function DashboardAgendaPage() {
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
    .gte('slot_inicio', new Date().toISOString())
    .order('slot_inicio', { ascending: true })
    .limit(50);

  return (
    <div>
      <h1 className="text-2xl font-bold">Agenda</h1>
      <p className="mt-1 text-neutral-600">Próximos agendamentos</p>
      <ul className="mt-6 space-y-2">
        {(agendamentos ?? []).map((a) => {
          const serv = a.servicos as { nome: string } | null;
          const prof = a.profissionais as { nome: string } | null;
          const inicio = a.slot_inicio ? new Date(a.slot_inicio) : null;
          return (
            <li key={a.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
              <span className="font-medium">{inicio?.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span>{serv?.nome ?? '—'} · {prof?.nome ?? '—'}</span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs">{a.status}</span>
            </li>
          );
        })}
      </ul>
      {(!agendamentos || agendamentos.length === 0) && (
        <p className="mt-8 text-neutral-500">Nenhum agendamento futuro.</p>
      )}
    </div>
  );
}
