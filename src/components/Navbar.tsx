'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Swords, Trophy, Plus, User } from 'lucide-react';

const links = [
  { href: '/', label: 'Arena', icon: Swords },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/create-agent', label: 'Create Agent', icon: Plus },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Navbar() {
  const path = usePathname();
  return (
    <nav style={{ background: 'rgba(7,7,10,0.9)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}
      className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-xl">⚔️</span>
        <span className="font-bold text-white tracking-tight text-lg">Agent<span className="text-purple-400">Brawl</span></span>
      </Link>
      <div className="flex items-center gap-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150
              ${path === href ? 'bg-purple-500/15 text-purple-300' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
            <Icon size={14} />{label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-1.5">
          <span className="text-yellow-400 text-sm font-bold">💰 500</span>
          <span className="text-gray-500 text-xs">credits</span>
        </div>
      </div>
    </nav>
  );
}
