import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function ChatListPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('id').eq('auth_user_id', user.id).single();
  if (!profile) return <p className="text-neutral-500">Perfil não encontrado.</p>;

  const { data: mensagens } = await supabase
    .from('mensagens')
    .select('estabelecimento_id, estabelecimentos ( id, nome )')
    .eq('cliente_id', profile.id);

  const estabelecimentosMap = new Map<string, { id: string; nome: string }>();
  (mensagens ?? []).forEach((m) => {
    const estab = m.estabelecimentos as { id: string; nome: string } | null;
    if (estab?.id) estabelecimentosMap.set(estab.id, estab);
  });
  const conversas = Array.from(estabelecimentosMap.values());

  return (
    <div>
      <h1 className="text-2xl font-bold">Chat</h1>
      <p className="mt-1 text-neutral-600">Conversas com estabelecimentos</p>
      <ul className="mt-6 space-y-2">
        {conversas.map((e) => (
          <li key={e.id}>
            <Link
              href={`/app/chat/${e.id}`}
              className="block rounded-lg border border-neutral-200 p-4 hover:border-neutral-300"
            >
              {e.nome}
            </Link>
          </li>
        ))}
      </ul>
      {conversas.length === 0 && (
        <p className="mt-8 text-neutral-500">Nenhuma conversa ainda. Agende um serviço para iniciar o chat.</p>
      )}
    </div>
  );
}
