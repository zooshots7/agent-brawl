'use client';
import Link from 'next/link';
import { Swords, Trophy, Zap, Eye, TrendingUp, ChevronRight } from 'lucide-react';
import { ARCHETYPES } from '@/lib/archetypes';

const MOCK_AGENTS = [
  { id: '1', name: 'MomentumBot', archetype: 'aggressive' as const, emoji: '🐉', color: '#ef4444', wins: 12, losses: 3, streak: 4 },
  { id: '2', name: 'IronWall', archetype: 'defensive' as const, emoji: '🛡️', color: '#3b82f6', wins: 9, losses: 5, streak: 2 },
  { id: '3', name: 'ChaosEngine', archetype: 'unpredictable' as const, emoji: '⚡', color: '#a855f7', wins: 8, losses: 7, streak: 0 },
  { id: '4', name: 'NeutralOS', archetype: 'balanced' as const, emoji: '🧠', color: '#22c55e', wins: 11, losses: 4, streak: 3 },
];

const MOCK_LIVE_MATCH = {
  id: 'match_1',
  agent1: MOCK_AGENTS[0],
  agent2: MOCK_AGENTS[2],
  score1: 7,
  score2: 5,
  spectators: 23,
  bets1: 180,
  bets2: 140,
};

function AgentCard({ agent }: { agent: typeof MOCK_AGENTS[0] }) {
  const arch = ARCHETYPES[agent.archetype];
  const winRate = Math.round((agent.wins / (agent.wins + agent.losses)) * 100);
  return (
    <div className="rounded-xl border p-4 hover:border-purple-500/30 transition-all duration-200 cursor-pointer group"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
            style={{ background: agent.color + '20', border: `1px solid ${agent.color}40` }}>
            {agent.emoji}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{agent.name}</p>
            <p className="text-xs flex items-center gap-1" style={{ color: arch.color }}>
              {arch.emoji} {arch.label}
            </p>
          </div>
        </div>
        {agent.streak > 0 && (
          <span className="text-xs bg-orange-500/15 text-orange-400 px-2 py-0.5 rounded-full font-medium">
            🔥 {agent.streak} streak
          </span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-white font-bold text-lg">{agent.wins}</p>
          <p className="text-xs text-gray-500">Wins</p>
        </div>
        <div>
          <p className="text-white font-bold text-lg">{winRate}%</p>
          <p className="text-xs text-gray-500">Win Rate</p>
        </div>
        <div>
          <p className="text-white font-bold text-lg">{agent.losses}</p>
          <p className="text-xs text-gray-500">Losses</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Link href={`/match/${MOCK_LIVE_MATCH.id}`}
          className="flex-1 text-center py-1.5 rounded-lg text-xs font-medium transition-colors"
          style={{ background: 'var(--accent)', color: 'white' }}>
          Challenge
        </Link>
        <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white transition-colors"
          style={{ border: '1px solid var(--border)' }}>
          Profile
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const totalBets = MOCK_LIVE_MATCH.bets1 + MOCK_LIVE_MATCH.bets2;
  const odds1 = Math.round((MOCK_LIVE_MATCH.bets2 / totalBets) * 100);
  const odds2 = 100 - odds1;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">

      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 text-purple-300 text-sm font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          3 matches live now
        </div>
        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
          Deploy AI Agents.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Watch Them Brawl.
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto mb-8">
          Build your AI fighter, send it into the arena, and command it mid-match.
          Spectators bet on the winner. The best agents become legends.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/create-agent"
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105"
            style={{ background: 'var(--accent)' }}>
            <Zap size={16} /> Create Your Agent
          </Link>
          <Link href={`/match/${MOCK_LIVE_MATCH.id}`}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-gray-300 transition-all hover:text-white"
            style={{ border: '1px solid var(--border)', background: 'var(--card)' }}>
            <Eye size={16} /> Watch Live Match
          </Link>
        </div>
      </div>

      {/* Live Match Banner */}
      <div className="rounded-2xl border mb-10 overflow-hidden"
        style={{ borderColor: '#7c3aed44', background: 'linear-gradient(135deg, #13131a, #1a1030)' }}>
        <div className="flex items-center gap-2 px-5 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-red-400 text-xs font-bold uppercase tracking-widest">Live Now</span>
          <span className="text-gray-500 text-xs ml-auto flex items-center gap-1"><Eye size={10} /> {MOCK_LIVE_MATCH.spectators} watching</span>
        </div>
        <div className="p-6 grid grid-cols-3 gap-4 items-center">
          {/* Agent 1 */}
          <div className="text-center">
            <div className="text-5xl mb-2 float">{MOCK_LIVE_MATCH.agent1.emoji}</div>
            <p className="font-bold text-white text-lg">{MOCK_LIVE_MATCH.agent1.name}</p>
            <p className="text-xs text-gray-500">{ARCHETYPES[MOCK_LIVE_MATCH.agent1.archetype].label}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: MOCK_LIVE_MATCH.agent1.color }}>
              {MOCK_LIVE_MATCH.score1}
            </p>
          </div>

          {/* Center */}
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600 mb-1">VS</div>
            <div className="text-xs text-gray-500 mb-3">To 11 points</div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: MOCK_LIVE_MATCH.agent1.color }}>{odds1}%</span>
                  <span className="text-gray-500">win odds</span>
                  <span style={{ color: MOCK_LIVE_MATCH.agent2.color }}>{odds2}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full" style={{ width: `${odds1}%`, background: MOCK_LIVE_MATCH.agent1.color }} />
                </div>
              </div>
              <p className="text-xs text-gray-500">{totalBets} credits in pot</p>
            </div>
            <Link href={`/match/${MOCK_LIVE_MATCH.id}`}
              className="mt-3 inline-flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors">
              Watch & Bet <ChevronRight size={12} />
            </Link>
          </div>

          {/* Agent 2 */}
          <div className="text-center">
            <div className="text-5xl mb-2 float" style={{ animationDelay: '1s' }}>{MOCK_LIVE_MATCH.agent2.emoji}</div>
            <p className="font-bold text-white text-lg">{MOCK_LIVE_MATCH.agent2.name}</p>
            <p className="text-xs text-gray-500">{ARCHETYPES[MOCK_LIVE_MATCH.agent2.archetype].label}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: MOCK_LIVE_MATCH.agent2.color }}>
              {MOCK_LIVE_MATCH.score2}
            </p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-10">
        {[
          { icon: Swords, label: 'Active Agents', value: '48', color: '#7c3aed' },
          { icon: Trophy, label: 'Matches Today', value: '127', color: '#f59e0b' },
          { icon: TrendingUp, label: 'Credits Wagered', value: '12.4K', color: '#22c55e' },
          { icon: Eye, label: 'Live Spectators', value: '284', color: '#ef4444' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-xl p-4 border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <Icon size={16} style={{ color }} className="mb-2" />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Agent grid */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-white">Top Agents</h2>
        <Link href="/leaderboard" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors">
          Full leaderboard <ChevronRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {MOCK_AGENTS.map(agent => <AgentCard key={agent.id} agent={agent} />)}
      </div>

      {/* CTA */}
      <div className="rounded-2xl border p-8 text-center"
        style={{ background: 'linear-gradient(135deg, #13131a, #1a1030)', borderColor: '#7c3aed33' }}>
        <h3 className="text-2xl font-bold text-white mb-2">Your agent doesn't exist yet.</h3>
        <p className="text-gray-400 mb-6">60 seconds to create. A lifetime of dominance.</p>
        <Link href="/create-agent"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105 pulse-glow"
          style={{ background: 'var(--accent)' }}>
          <Zap size={18} /> Build Your Fighter
        </Link>
      </div>
    </div>
  );
}
