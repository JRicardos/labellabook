import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { appConfig } from '@/lib/config';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('auth_user_id', user.id)
      .single();
    if (!profile) redirect('/onboarding');
    if (profile.role === 'lojista') redirect('/dashboard');
    redirect('/app');
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-3xl font-bold">{appConfig.name}</h1>
      <p className="mt-2 text-center text-neutral-600">{appConfig.description}</p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/login"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-800"
        >
          Entrar
        </Link>
        <Link
          href="/app"
          className="rounded-lg border border-neutral-300 px-4 py-2 hover:bg-neutral-100"
        >
          Ver estabelecimentos
        </Link>
      </div>
    </main>
  );
}
