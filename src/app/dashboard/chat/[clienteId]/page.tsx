import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ChatBoxLojista from './ChatBoxLojista';

export default async function DashboardChatClientePage({ params }: { params: Promise<{ clienteId: string }> }) {
  const { clienteId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: mensagens } = await supabase
    .from('mensagens')
    .select('id, conteudo, enviado_por, created_at')
    .eq('estabelecimento_id', estabId)
    .eq('cliente_id', clienteId)
    .order('created_at', { ascending: true });

  return (
    <div>
      <Link href="/dashboard/chat" className="text-sm text-neutral-500 hover:underline">← Voltar</Link>
      <h1 className="mt-4 text-xl font-bold">Chat — Cliente {clienteId.slice(0, 8)}…</h1>
      <ChatBoxLojista
        estabelecimentoId={estabId}
        clienteId={clienteId}
        initialMessages={mensagens ?? []}
      />
    </div>
  );
}
