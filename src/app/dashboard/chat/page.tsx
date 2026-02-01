import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardChatPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: mensagens } = await supabase
    .from('mensagens')
    .select('cliente_id, profiles ( id )')
    .eq('estabelecimento_id', estabId);

  const clienteIds = [...new Set((mensagens ?? []).map((m) => (m as { cliente_id: string }).cliente_id))];
  const { data: clientes } = await supabase
    .from('profiles')
    .select('id')
    .in('id', clienteIds.length ? clienteIds : ['']);

  return (
    <div>
      <h1 className="text-2xl font-bold">Chat</h1>
      <p className="mt-1 text-neutral-600">Conversas com clientes</p>
      <ul className="mt-6 space-y-2">
        {(clientes ?? []).filter(Boolean).map((c) => (
          <li key={c.id}>
            <Link
              href={`/dashboard/chat/${c.id}`}
              className="block rounded-lg border border-neutral-200 p-4 hover:border-neutral-300"
            >
              Cliente {c.id.slice(0, 8)}…
            </Link>
          </li>
        ))}
      </ul>
      {(!clientes || clientes.length === 0) && (
        <p className="mt-8 text-neutral-500">Nenhuma conversa ainda.</p>
      )}
    </div>
  );
}
