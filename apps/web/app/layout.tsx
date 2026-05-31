import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/lib/providers';

export const metadata: Metadata = {
  title: 'tRPC Monorepo Kanban . 10',
  description: 'End-to-end type-safe Kanban with tRPC + Drizzle.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><style dangerouslySetInnerHTML={{ __html: 'html,body{font-family:Arial,Helvetica,sans-serif;}' }} /></head>
      <body className="bg-slate-50 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
