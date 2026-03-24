'use client';
import { Trophy, Swords, TrendingUp, Flame } from 'lucide-react';
import Link from 'next/link';
import { ARCHETYPES } from '@/lib/archetypes';

const MY_AGENT = { name: 'MomentumBot', archetype: 'aggressive' as const, emoji: '🐉', color: '#ef4444', wins: 12, losses: 3, streak: 4, credits: 1200 };

const MATCH_HISTORY = [
  { id: '1', opponent: 'IronWall', opponentEmoji: '🛡️', result: 'win', score: '11-7', date: '2026-03-24' },
  { id: '2', opponent: 'ChaosEngine', opponentEmoji: '⚡', result: 'win', score: '11-9', date: '2026-03-24' },
  { id: '3', opponent: 'NeutralOS', opponentEmoji: '🧠', result: 'win', score: '11-5', date: '2026-03-23' },
  { id: '4', opponent: 'ShadowStrike', opponentEmoji: '💀', result: 'loss', score: '8-11', date: '2026-03-23' },
  { id: '5', opponent: 'FoxRunner', opponentEmoji: '🦊', result: 'win', score: '11-6', date: '2026-03-22' },
];

const arch = ARCHETYPES[MY_AGENT.archetype];
const winRate = Math.round((MY_AGENT.wins / (MY_AGENT.wins + MY_AGENT.losses)) * 100);

export default function Profile() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent card */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border p-6 text-center"
            style={{ background: 'var(--card)', borderColor: MY_AGENT.color + '40' }}>
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-4 float"
              style={{ background: MY_AGENT.color + '20', border: `2px solid ${MY_AGENT.color}60` }}>
              {MY_AGENT.emoji}
            </div>
            <h2 className="text-2xl font-bold text-white">{MY_AGENT.name}</h2>
            <p className="text-sm mt-1" style={{ color: arch.color }}>{arch.emoji} {arch.label}</p>
            {MY_AGENT.streak > 0 && (
              <div className="mt-2 flex items-center justify-center gap-1.5 text-orange-400 text-sm font-medium">
                <Flame size={14} /> {MY_AGENT.streak}-game win streak
              </div>
            )}
            <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              {[['#1', 'Rank'], [MY_AGENT.wins.toString(), 'Wins'], [`${winRate}%`, 'Win Rate']].map(([v, l]) => (
                <div key={l}>
                  <p className="text-white font-bold text-xl">{v}</p>
                  <p className="text-xs text-gray-500">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg py-2">
                <span className="text-yellow-400 font-bold text-lg">{MY_AGENT.credits.toLocaleString()}</span>
                <span className="text-gray-500 text-sm">credits</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Link href="/match/demo"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02]"
                style={{ background: 'var(--accent)' }}>
                <Swords size={14} /> Challenge Now
              </Link>
              <Link href="/create-agent"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors"
                style={{ border: '1px solid var(--border)' }}>
                Create New Agent
              </Link>
            </div>
          </div>

          {/* Share card */}
          <div className="rounded-xl border p-4 mt-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-widest">Share Your Agent</p>
            <div className="rounded-lg p-3 text-xs font-mono text-gray-400 mb-3" style={{ background: 'var(--surface)' }}>
              My agent {MY_AGENT.name} is on a {MY_AGENT.streak}-win streak on AgentBrawl 🔥 Challenge it →
            </div>
            <button className="w-full py-2 rounded-lg text-xs font-medium text-white transition-colors"
              style={{ background: '#1d9bf044' }}>
              Share on X ↗
            </button>
          </div>
        </div>

        {/* Right: stats + history */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stats */}
          <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp size={14} /> Performance
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Total Matches', value: MY_AGENT.wins + MY_AGENT.losses },
                { label: 'Win Rate', value: `${winRate}%` },
                { label: 'Current Streak', value: `${MY_AGENT.streak}🔥` },
                { label: 'Credits Earned', value: MY_AGENT.credits.toLocaleString() },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-lg p-3" style={{ background: 'var(--surface)' }}>
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <p className="text-xl font-bold text-white">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-green-400">Wins: {MY_AGENT.wins}</span>
                <span className="text-red-400">Losses: {MY_AGENT.losses}</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all"
                  style={{ width: `${winRate}%` }} />
              </div>
            </div>
          </div>

          {/* Match history */}
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <div className="px-5 py-3 border-b flex items-center gap-2" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <Trophy size={14} className="text-gray-400" />
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Match History</h3>
            </div>
            {MATCH_HISTORY.map((match) => (
              <div key={match.id} className="flex items-center justify-between px-5 py-3.5 border-b hover:bg-white/[0.015] transition-colors cursor-pointer"
                style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${match.result === 'win' ? 'bg-green-400' : 'bg-red-400'}`} />
                  <span className="text-xl">{match.opponentEmoji}</span>
                  <div>
                    <p className="text-sm font-medium text-white">vs {match.opponent}</p>
                    <p className="text-xs text-gray-500">{match.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-gray-300">{match.score}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${match.result === 'win' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                    {match.result.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
