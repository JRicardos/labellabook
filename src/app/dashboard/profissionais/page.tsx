import { createClient } from '@/lib/supabase/server';

export default async function DashboardProfissionaisPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('estabelecimento_id').eq('auth_user_id', user.id).single();
  const estabId = profile?.estabelecimento_id;
  if (!estabId) return null;

  const { data: profissionais } = await supabase
    .from('profissionais')
    .select('id, nome, ativo')
    .eq('estabelecimento_id', estabId)
    .order('nome');

  return (
    <div>
      <h1 className="text-2xl font-bold">Profissionais</h1>
      <p className="mt-1 text-neutral-600">Profissionais do estabelecimento</p>
      <ul className="mt-6 space-y-2">
        {(profissionais ?? []).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded border border-neutral-200 p-3">
            <span className="font-medium">{p.nome}</span>
            <span className={`rounded px-2 py-0.5 text-xs ${p.ativo ? 'bg-green-100 text-green-800' : 'bg-neutral-100'}`}>
              {p.ativo ? 'Ativo' : 'Inativo'}
            </span>
          </li>
        ))}
      </ul>
      {(!profissionais || profissionais.length === 0) && (
        <p className="mt-8 text-neutral-500">Nenhum profissional cadastrado. Adicione na página do estabelecimento.</p>
      )}
    </div>
  );
}
