import type { Metadata } from 'next';
import { appConfig } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  title: appConfig.name,
  description: appConfig.description,
  manifest: '/manifest.json',
  appleWebApp: { capable: true, title: appConfig.name },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
