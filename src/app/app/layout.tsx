import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { appConfig } from '@/lib/config';
import { isFeatureEnabled } from '@/lib/feature-flags';
import SignOutButton from '@/components/SignOutButton';

export default async function AppLayout({
  children,
}: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('auth_user_id', user.id)
    .single();
  if (!profile) redirect('/onboarding');
  if (profile.role === 'lojista') redirect('/dashboard');

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/app" className="font-bold text-lg">{appConfig.name}</Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/app" className="hover:underline">Início</Link>
            {isFeatureEnabled('AGENDAMENTO_CLIENTE') && (
              <Link href="/app/agendamentos" className="hover:underline">Meus agendamentos</Link>
            )}
            {isFeatureEnabled('CHAT_INTERNO') && (
              <Link href="/app/chat" className="hover:underline">Chat</Link>
            )}
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
