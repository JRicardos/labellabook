'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function OnboardingPage() {
  const [role, setRole] = useState<'cliente' | 'lojista'>('cliente');
  const [nomeEstab, setNomeEstab] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push('/login');
    });
  }, [supabase.auth, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('Sessão expirada.');
      setLoading(false);
      return;
    }
    if (role === 'cliente') {
      const { error: err } = await supabase.from('profiles').insert({
        auth_user_id: user.id,
        role: 'cliente',
      });
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
      router.push('/app');
      router.refresh();
      setLoading(false);
      return;
    }
    const { data: estab, error: errEstab } = await supabase
      .from('estabelecimentos')
      .insert({ owner_id: user.id, nome: nomeEstab || 'Meu estabelecimento' })
      .select('id')
      .single();
    if (errEstab) {
      setError(errEstab.message);
      setLoading(false);
      return;
    }
    const { error: errProfile } = await supabase.from('profiles').insert({
      auth_user_id: user.id,
      role: 'lojista',
      estabelecimento_id: estab?.id,
    });
    if (errProfile) {
      setError(errProfile.message);
      setLoading(false);
      return;
    }
    router.push('/dashboard');
    router.refresh();
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-bold">Bem-vindo ao LabelBook</h1>
      <p className="mt-2 text-neutral-600">Como você vai usar o app?</p>
      <form onSubmit={handleSubmit} className="mt-8 w-full max-w-sm space-y-6">
        <div>
          <label className="flex cursor-pointer items-center gap-2 rounded border border-neutral-200 p-3">
            <input type="radio" name="role" value="cliente" checked={role === 'cliente'} onChange={() => setRole('cliente')} />
            <span>Quero agendar serviços (cliente)</span>
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded border border-neutral-200 p-3">
            <input type="radio" name="role" value="lojista" checked={role === 'lojista'} onChange={() => setRole('lojista')} />
            <span>Sou profissional/estabelecimento (lojista)</span>
          </label>
        </div>
        {role === 'lojista' && (
          <div>
            <label className="block text-sm font-medium">Nome do estabelecimento</label>
            <input
              type="text"
              value={nomeEstab}
              onChange={(e) => setNomeEstab(e.target.value)}
              placeholder="Ex.: Barbearia do João"
              className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            />
          </div>
        )}
        {error && <p className="text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-neutral-900 py-2 text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? 'Salvando...' : 'Continuar'}
        </button>
      </form>
    </main>
  );
}
