'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

type Msg = { id: string; conteudo: string; enviado_por: string; created_at: string };

export default function ChatBox({
  estabelecimentoId,
  clienteId,
  initialMessages,
}: {
  estabelecimentoId: string;
  clienteId: string;
  initialMessages: Msg[];
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const channel = supabase
      .channel(`chat:${estabelecimentoId}:${clienteId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensagens',
          filter: `estabelecimento_id=eq.${estabelecimentoId}&cliente_id=eq.${clienteId}`,
        },
        (payload) => {
          const row = payload.new as Msg;
          if (row.cliente_id === clienteId) setMessages((m) => [...m, row]);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, estabelecimentoId, clienteId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim() || loading) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('mensagens')
      .insert({
        estabelecimento_id: estabelecimentoId,
        cliente_id: clienteId,
        enviado_por: 'cliente',
        conteudo: newMessage.trim(),
      })
      .select('id, conteudo, enviado_por, created_at')
      .single();
    setLoading(false);
    if (!error && data) {
      setMessages((m) => [...m, data as Msg]);
      setNewMessage('');
    }
  }

  return (
    <div className="mt-6 flex flex-col rounded-lg border border-neutral-200 bg-white">
      <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto p-4">
        {messages.map((msg) => (
          <li
            key={msg.id}
            className={`rounded px-3 py-2 ${msg.enviado_por === 'cliente' ? 'ml-8 bg-blue-100 text-right' : 'mr-8 bg-neutral-100'}`}
          >
            {msg.conteudo}
            <span className="ml-2 text-xs text-neutral-400">
              {new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </li>
        ))}
        <div ref={bottomRef} />
      </ul>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-neutral-200 p-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-1 rounded border border-neutral-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading || !newMessage.trim()}
          className="rounded bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
