import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardHomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const hoje = new Date().toISOString().slice(0, 10);
  const amanha = new Date(Date.now() + 86400 * 1000).toISOString().slice(0, 10);

  const { data: agendamentosHoje } = await supabase
    .from('agendamentos')
    .select('id, slot_inicio, slot_fim, status, servicos ( nome ), profissionais ( nome ), profiles ( auth_user_id )')
    .eq('estabelecimento_id', estabId)
    .gte('slot_inicio', `${hoje}T00:00:00`)
    .lt('slot_inicio', `${amanha}T00:00:00`)
    .order('slot_inicio');

  const { data: estabelecimento } = await supabase
    .from('estabelecimentos')
    .select('nome')
    .eq('id', estabId)
    .single();

  return (
    <div>
      <h1 className="text-2xl font-bold">Visão geral</h1>
      <p className="mt-1 text-neutral-600">{estabelecimento?.nome ?? 'Dashboard'}</p>
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Agendamentos de hoje</h2>
        <ul className="mt-4 space-y-2">
          {(agendamentosHoje ?? []).map((a) => {
            const serv = a.servicos as { nome: string } | null;
            const prof = a.profissionais as { nome: string } | null;
            const inicio = a.slot_inicio ? new Date(a.slot_inicio) : null;
            return (
              <li key={a.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
                <span>{inicio?.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                <span>{serv?.nome ?? '—'} · {prof?.nome ?? '—'}</span>
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs">{a.status}</span>
              </li>
            );
          })}
        </ul>
        {(!agendamentosHoje || agendamentosHoje.length === 0) && (
          <p className="mt-4 text-neutral-500">Nenhum agendamento hoje.</p>
        )}
        <Link href="/dashboard/agenda" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Ver agenda completa</Link>
      </section>
    </div>
  );
}
