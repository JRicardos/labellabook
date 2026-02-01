'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Servico = { id: string; nome: string; duracao_minutos: number; preco_cents: number };
type Profissional = { id: string; nome: string };

export default function AgendarForm({
  estabelecimentoId,
  servicos,
  profissionais,
  clienteId,
  servicoIdPreSelected,
}: {
  estabelecimentoId: string;
  servicos: Servico[];
  profissionais: Profissional[];
  clienteId: string;
  servicoIdPreSelected?: string;
}) {
  const [servicoId, setServicoId] = useState(servicoIdPreSelected ?? servicos[0]?.id ?? '');
  const [profissionalId, setProfissionalId] = useState(profissionais[0]?.id ?? '');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('09:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  if (!clienteId) {
    return <p className="mt-4 text-red-600">Faça login para agendar.</p>;
  }

  const servico = servicos.find((s) => s.id === servicoId);
  const duracao = servico?.duracao_minutos ?? 60;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const slotInicio = new Date(`${data}T${hora}:00`);
    const slotFim = new Date(slotInicio.getTime() + duracao * 60 * 1000);
    const { error: err } = await supabase.from('agendamentos').insert({
      estabelecimento_id: estabelecimentoId,
      servico_id: servicoId,
      profissional_id: profissionalId,
      cliente_id: clienteId,
      slot_inicio: slotInicio.toISOString(),
      slot_fim: slotFim.toISOString(),
      status: 'confirmado',
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.push('/app/agendamentos');
    router.refresh();
  }

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md space-y-4">
      <div>
        <label className="block text-sm font-medium">Serviço</label>
        <select
          value={servicoId}
          onChange={(e) => setServicoId(e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        >
          {servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome} — {(s.preco_cents / 100).toFixed(2)} · {s.duracao_minutos} min
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium">Profissional</label>
        <select
          value={profissionalId}
          onChange={(e) => setProfissionalId(e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        >
          {profissionais.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium">Data</label>
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          min={minDate}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Horário</label>
        <input
          type="time"
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        />
      </div>
      {error && <p className="text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-neutral-900 py-2 text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {loading ? 'Agendando...' : 'Confirmar agendamento'}
      </button>
    </form>
  );
}
