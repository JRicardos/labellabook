'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Estab = { id: string; nome: string; endereco: string | null; cidade: string | null; estado: string | null; cep: string | null } | null;
type Categoria = { id: string; nome: string; slug: string };
type Servico = { id: string; nome: string; duracao_minutos: number; preco_cents: number; categoria_id: string };
type Profissional = { id: string; nome: string; ativo: boolean };

export default function EstabelecimentoForm({
  estabelecimento,
  categorias,
  categoriaIds,
  servicos,
  profissionais,
}: {
  estabelecimento: Estab;
  categorias: Categoria[];
  categoriaIds: string[];
  servicos: Servico[];
  profissionais: Profissional[];
}) {
  const [nome, setNome] = useState(estabelecimento?.nome ?? '');
  const [endereco, setEndereco] = useState(estabelecimento?.endereco ?? '');
  const [cidade, setCidade] = useState(estabelecimento?.cidade ?? '');
  const [estado, setEstado] = useState(estabelecimento?.estado ?? '');
  const [cep, setCep] = useState(estabelecimento?.cep ?? '');
  const [selectedCategorias, setSelectedCategorias] = useState<string[]>(categoriaIds);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const estabId = estabelecimento?.id;
  if (!estabId) return null;

  function toggleCategoria(id: string) {
    setSelectedCategorias((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmitDados(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase
      .from('estabelecimentos')
      .update({ nome, endereco: endereco || null, cidade: cidade || null, estado: estado || null, cep: cep || null })
      .eq('id', estabId);
    setLoading(false);
    router.refresh();
  }

  async function handleSubmitCategorias(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from('estabelecimento_categorias').delete().eq('estabelecimento_id', estabId);
    if (selectedCategorias.length > 0) {
      await supabase.from('estabelecimento_categorias').insert(
        selectedCategorias.map((categoria_id) => ({ estabelecimento_id: estabId, categoria_id }))
      );
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-8">
      <form onSubmit={handleSubmitDados} className="max-w-md space-y-4 rounded-lg border border-neutral-200 p-4">
        <h3 className="font-semibold">Dados do estabelecimento</h3>
        <div>
          <label className="block text-sm font-medium">Nome</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Endereço</label>
          <input
            type="text"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-sm font-medium">Cidade</label>
            <input
              type="text"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Estado</label>
            <input
              type="text"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="mt-1 w-20 rounded border border-neutral-300 px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">CEP</label>
          <input
            type="text"
            value={cep}
            onChange={(e) => setCep(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
          />
        </div>
        <button type="submit" disabled={loading} className="rounded bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-800 disabled:opacity-50">
          Salvar dados
        </button>
      </form>

      <form onSubmit={handleSubmitCategorias} className="max-w-md space-y-4 rounded-lg border border-neutral-200 p-4">
        <h3 className="font-semibold">Categorias de atuação</h3>
        <ul className="space-y-2">
          {categorias.map((c) => (
            <li key={c.id}>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedCategorias.includes(c.id)}
                  onChange={() => toggleCategoria(c.id)}
                />
                {c.nome}
              </label>
            </li>
          ))}
        </ul>
        <button type="submit" disabled={loading} className="rounded bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-800 disabled:opacity-50">
          Salvar categorias
        </button>
      </form>

      <section>
        <h3 className="font-semibold">Serviços</h3>
        <ul className="mt-2 space-y-2">
          {servicos.map((s) => (
            <li key={s.id} className="rounded border border-neutral-200 p-2 text-sm">
              {s.nome} — {(s.preco_cents / 100).toFixed(2)} · {s.duracao_minutos} min
            </li>
          ))}
        </ul>
        {servicos.length === 0 && <p className="text-neutral-500 text-sm">Nenhum serviço. Adicione via API ou futura tela de CRUD.</p>}
      </section>

      <section>
        <h3 className="font-semibold">Profissionais</h3>
        <ul className="mt-2 space-y-2">
          {profissionais.map((p) => (
            <li key={p.id} className="rounded border border-neutral-200 p-2 text-sm">
              {p.nome} {p.ativo ? '(ativo)' : '(inativo)'}
            </li>
          ))}
        </ul>
        {profissionais.length === 0 && <p className="text-neutral-500 text-sm">Nenhum profissional. Adicione via API ou futura tela de CRUD.</p>}
      </section>
    </div>
  );
}
