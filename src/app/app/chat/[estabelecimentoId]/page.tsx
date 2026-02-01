import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ChatBox from './ChatBox';

export default async function ChatEstabelecimentoPage({ params }: { params: Promise<{ estabelecimentoId: string }> }) {
  const { estabelecimentoId } = await params;
  const supabase = await createClient();
  const { data: estabelecimento } = await supabase
    .from('estabelecimentos')
    .select('id, nome')
    .eq('id', estabelecimentoId)
    .single();
  if (!estabelecimento) notFound();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('id').eq('auth_user_id', user.id).single();
  if (!profile) return <p className="text-neutral-500">Perfil não encontrado.</p>;

  const { data: mensagens } = await supabase
    .from('mensagens')
    .select('id, conteudo, enviado_por, created_at')
    .eq('estabelecimento_id', estabelecimentoId)
    .eq('cliente_id', profile.id)
    .order('created_at', { ascending: true });

  return (
    <div>
      <Link href="/app/chat" className="text-sm text-neutral-500 hover:underline">← Voltar</Link>
      <h1 className="mt-4 text-xl font-bold">Chat — {estabelecimento.nome}</h1>
      <ChatBox
        estabelecimentoId={estabelecimentoId}
        clienteId={profile.id}
        initialMessages={mensagens ?? []}
      />
    </div>
  );
}
