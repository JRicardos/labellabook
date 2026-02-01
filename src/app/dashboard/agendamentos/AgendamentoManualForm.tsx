'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Servico = { id: string; nome: string; duracao_minutos?: number };
type Profissional = { id: string; nome: string };
type Cliente = { id: string };

export default function AgendamentoManualForm({
  estabelecimentoId,
  servicos,
  profissionais,
  clientes,
}: {
  estabelecimentoId: string;
  servicos: Servico[];
  profissionais: Profissional[];
  clientes: Cliente[];
}) {
  const [clienteId, setClienteId] = useState(clientes[0]?.id ?? '');
  const [servicoId, setServicoId] = useState(servicos[0]?.id ?? '');
  const [profissionalId, setProfissionalId] = useState(profissionais[0]?.id ?? '');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('09:00');
  const selectedServico = servicos.find((s) => s.id === servicoId);
  const duracao = selectedServico?.duracao_minutos ?? 60;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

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
    router.refresh();
  }

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md space-y-4 rounded-lg border border-neutral-200 p-4">
      <h3 className="font-semibold">Novo agendamento</h3>
      <div>
        <label className="block text-sm font-medium">Cliente</label>
        <select
          value={clienteId}
          onChange={(e) => setClienteId(e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        >
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>Cliente {c.id.slice(0, 8)}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium">Serviço</label>
        <select
          value={servicoId}
          onChange={(e) => setServicoId(e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          required
        >
          {servicos.map((s) => (
            <option key={s.id} value={s.id}>{s.nome}</option>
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
      <p className="text-sm text-neutral-500">Duração: {duracao} min (conforme serviço)</p>
      {error && <p className="text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-neutral-900 py-2 text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {loading ? 'Criando...' : 'Criar agendamento'}
      </button>
    </form>
  );
}
