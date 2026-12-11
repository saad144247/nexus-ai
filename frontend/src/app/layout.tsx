import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Nexus AI — SaaS Analytics & Revenue Dashboard',
  description: 'Real-time ARR, cohort retention, and subscription intelligence',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#F5F6FA] text-slate-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}