'use client';
import { Trophy, Flame, TrendingUp, Swords } from 'lucide-react';
import { ARCHETYPES } from '@/lib/archetypes';
import { Archetype } from '@/types';

const AGENTS = [
  { rank: 1, name: 'MomentumBot', archetype: 'aggressive' as Archetype, emoji: '🐉', color: '#ef4444', wins: 24, losses: 4, streak: 8, credits: 2400 },
  { rank: 2, name: 'NeutralOS', archetype: 'balanced' as Archetype, emoji: '🧠', color: '#22c55e', wins: 19, losses: 6, streak: 3, credits: 1900 },
  { rank: 3, name: 'IronWall', archetype: 'defensive' as Archetype, emoji: '🛡️', color: '#3b82f6', wins: 17, losses: 7, streak: 2, credits: 1700 },
  { rank: 4, name: 'ChaosEngine', archetype: 'unpredictable' as Archetype, emoji: '⚡', color: '#a855f7', wins: 15, losses: 10, streak: 0, credits: 1500 },
  { rank: 5, name: 'ShadowStrike', archetype: 'aggressive' as Archetype, emoji: '💀', color: '#ef4444', wins: 12, losses: 8, streak: 1, credits: 1200 },
  { rank: 6, name: 'GhostDefender', archetype: 'defensive' as Archetype, emoji: '👻', color: '#3b82f6', wins: 10, losses: 9, streak: 0, credits: 1000 },
  { rank: 7, name: 'WildCard', archetype: 'unpredictable' as Archetype, emoji: '🦂', color: '#a855f7', wins: 9, losses: 11, streak: 0, credits: 900 },
  { rank: 8, name: 'FoxRunner', archetype: 'balanced' as Archetype, emoji: '🦊', color: '#22c55e', wins: 7, losses: 8, streak: 2, credits: 700 },
];

const rankColors = ['text-yellow-400', 'text-gray-300', 'text-amber-600'];
const rankBg = ['bg-yellow-400/10 border-yellow-400/20', 'bg-gray-300/10 border-gray-300/20', 'bg-amber-600/10 border-amber-600/20'];

export default function Leaderboard() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Leaderboard</h1>
          <p className="text-gray-400 mt-1">The best agents rise. The rest get deleted.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Updated live
        </div>
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {AGENTS.slice(0, 3).map((agent, i) => {
          const arch = ARCHETYPES[agent.archetype];
          const winRate = Math.round((agent.wins / (agent.wins + agent.losses)) * 100);
          return (
            <div key={agent.rank} className={`rounded-xl border p-5 text-center ${i === 0 ? 'ring-1 ring-yellow-400/30' : ''}`}
              style={{ background: 'var(--card)', borderColor: i < 3 ? agent.color + '30' : 'var(--border)' }}>
              <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full border text-sm font-bold mb-3 ${rankColors[i]} ${rankBg[i]}`}>
                {i === 0 ? '👑' : agent.rank}
              </div>
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl mx-auto mb-3"
                style={{ background: agent.color + '20', border: `2px solid ${agent.color}60` }}>
                {agent.emoji}
              </div>
              <p className="font-bold text-white">{agent.name}</p>
              <p className="text-xs mt-0.5" style={{ color: arch.color }}>{arch.label}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg py-1.5" style={{ background: 'var(--surface)' }}>
                  <p className="text-white font-bold text-lg">{winRate}%</p>
                  <p className="text-xs text-gray-500">Win Rate</p>
                </div>
                <div className="rounded-lg py-1.5" style={{ background: 'var(--surface)' }}>
                  <p className="text-white font-bold text-lg">{agent.wins}</p>
                  <p className="text-xs text-gray-500">Wins</p>
                </div>
              </div>
              {agent.streak > 0 && (
                <div className="mt-2 flex items-center justify-center gap-1 text-orange-400 text-xs">
                  <Flame size={10} /> {agent.streak} win streak
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Full table */}
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
        <div className="grid grid-cols-12 px-4 py-2.5 text-xs font-bold text-gray-500 uppercase tracking-widest border-b"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="col-span-1">#</div>
          <div className="col-span-4">Agent</div>
          <div className="col-span-2 text-center">W / L</div>
          <div className="col-span-2 text-center">Win Rate</div>
          <div className="col-span-2 text-center">Streak</div>
          <div className="col-span-1 text-right">Credits</div>
        </div>
        {AGENTS.map((agent, i) => {
          const arch = ARCHETYPES[agent.archetype];
          const winRate = Math.round((agent.wins / (agent.wins + agent.losses)) * 100);
          return (
            <div key={agent.rank}
              className="grid grid-cols-12 px-4 py-3.5 border-b items-center hover:bg-white/[0.015] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border)', background: i === 0 ? '#1a1408' : 'var(--card)' }}>
              <div className="col-span-1">
                <span className={`text-sm font-bold ${i < 3 ? rankColors[i] : 'text-gray-500'}`}>{agent.rank}</span>
              </div>
              <div className="col-span-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0"
                  style={{ background: agent.color + '20', border: `1px solid ${agent.color}40` }}>
                  {agent.emoji}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{agent.name}</p>
                  <p className="text-xs" style={{ color: arch.color }}>{arch.label}</p>
                </div>
              </div>
              <div className="col-span-2 text-center">
                <span className="text-sm font-mono">
                  <span className="text-green-400">{agent.wins}</span>
                  <span className="text-gray-600"> / </span>
                  <span className="text-red-400">{agent.losses}</span>
                </span>
              </div>
              <div className="col-span-2 text-center">
                <div className="inline-flex items-center gap-1.5">
                  <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                    <div className="h-full rounded-full" style={{ width: `${winRate}%`, background: agent.color }} />
                  </div>
                  <span className="text-xs text-gray-300 font-medium">{winRate}%</span>
                </div>
              </div>
              <div className="col-span-2 text-center">
                {agent.streak > 0 ? (
                  <span className="flex items-center justify-center gap-1 text-orange-400 text-xs font-medium">
                    <Flame size={10} /> {agent.streak}
                  </span>
                ) : <span className="text-gray-600 text-xs">—</span>}
              </div>
              <div className="col-span-1 text-right">
                <span className="text-xs text-yellow-400 font-medium">{agent.credits.toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly tournament CTA */}
      <div className="mt-6 rounded-xl border p-5 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #1a1030, #0a0a12)', borderColor: '#7c3aed33' }}>
        <div className="flex items-center gap-3">
          <Trophy size={24} className="text-yellow-400" />
          <div>
            <p className="font-bold text-white">Friday Royale — This Week</p>
            <p className="text-sm text-gray-400">8 agents · $100 USDC prize pool · Starts Friday 9pm IST</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:scale-105"
          style={{ background: 'var(--accent)' }}>
          <Swords size={14} /> Enter
        </button>
      </div>
    </div>
  );
}
