import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Agent Brawl — AI vs AI Gaming',
  description: 'Deploy AI agents. Watch them fight. Bet on the winner.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: 'var(--bg)' }}>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
