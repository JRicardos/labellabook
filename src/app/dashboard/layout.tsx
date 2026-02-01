import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { appConfig } from '@/lib/config';
import { isFeatureEnabled } from '@/lib/feature-flags';
import SignOutButton from '@/components/SignOutButton';

export default async function DashboardLayout({
  children,
}: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, estabelecimento_id')
    .eq('auth_user_id', user.id)
    .single();
  if (!profile) redirect('/onboarding');
  if (profile.role !== 'lojista' || !profile.estabelecimento_id) redirect('/app');

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="font-bold text-lg">{appConfig.name} — Dashboard</Link>
          <nav className="flex gap-4 text-sm">
            {isFeatureEnabled('DASHBOARD_BASICO') && (
              <>
                <Link href="/dashboard" className="hover:underline">Visão geral</Link>
                <Link href="/dashboard/agenda" className="hover:underline">Agenda</Link>
                <Link href="/dashboard/agendamentos" className="hover:underline">Agendamentos</Link>
                <Link href="/dashboard/servicos" className="hover:underline">Serviços</Link>
                <Link href="/dashboard/profissionais" className="hover:underline">Profissionais</Link>
                <Link href="/dashboard/estabelecimento" className="hover:underline">Estabelecimento</Link>
              </>
            )}
            {isFeatureEnabled('CHAT_INTERNO') && (
              <Link href="/dashboard/chat" className="hover:underline">Chat</Link>
            )}
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
