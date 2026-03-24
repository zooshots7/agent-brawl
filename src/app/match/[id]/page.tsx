'use client';
import { useState, useEffect, useRef } from 'react';
import { Eye, Send, Trophy, Zap } from 'lucide-react';
import { ARCHETYPES } from '@/lib/archetypes';
import { Archetype } from '@/types';
import { GameState, MatchEvent } from '@/types';
import { createInitialState, tickPhysics, applyAction } from '@/lib/gameEngine';

const AGENT1 = { id: 'a1', name: 'MomentumBot', archetype: 'aggressive' as const, emoji: '🐉', color: '#ef4444' };
const AGENT2 = { id: 'a2', name: 'ChaosEngine', archetype: 'unpredictable' as const, emoji: '⚡', color: '#a855f7' };

const AI_RESPONSES: Record<string, string[]> = {
  aggressive: ['SMASH|You call that a return?', 'RUSH|Coming for you!', 'DRIVE|Full power!', 'SMASH|Too slow!', 'FEINT|Gotcha!'],
  unpredictable: ['SPIN|Wha— what?!', 'TRICK|Nobody expects this!', 'TELEPORT|Chaos reigns!', 'SMASH|Random chaos!', 'BLOCK|Plot twist!'],
  defensive: ['BLOCK|Calculated.', 'COUNTER|I see you.', 'POSITION|Patience.', 'LOFT|Read and react.', 'WAIT|Your move.'],
  balanced: ['DRIVE|Analyzing...', 'COUNTER|Adapting.', 'SMASH|Opening found!', 'LOFT|Strategic play.', 'BLOCK|Holding position.'],
};

function getAIAction(archetype: string): { action: string; comment: string } {
  const responses = AI_RESPONSES[archetype] || AI_RESPONSES.balanced;
  const pick = responses[Math.floor(Math.random() * responses.length)];
  const [action, comment] = pick.split('|');
  return { action, comment };
}

type AgentInfo = { id: string; name: string; archetype: Archetype; emoji: string; color: string };

function GameCanvas({ state, agent1, agent2 }: {
  state: GameState;
  agent1: AgentInfo;
  agent2: AgentInfo;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Clear
    ctx.fillStyle = '#07070a';
    ctx.fillRect(0, 0, W, H);

    // Court lines
    ctx.strokeStyle = '#1e1e2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, W - 20, H - 20);

    // Net
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 10);
    ctx.lineTo(W / 2, H - 10);
    ctx.stroke();

    // Net top accent
    ctx.fillStyle = '#3a3a4a';
    ctx.fillRect(W / 2 - 2, 10, 4, 20);

    // Ground line
    ctx.strokeStyle = '#1a1a2a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, H - 50);
    ctx.lineTo(W - 10, H - 50);
    ctx.stroke();

    // Ball trail effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const bx = (state.ball.x / 100) * W;
    const by = (state.ball.y / 100) * H;
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Players
    const drawPlayer = (x: number, y: number, agent: AgentInfo, action: string) => {
      const px = (x / 100) * W;
      const py = H - 55;

      // Glow
      ctx.shadowBlur = 20;
      ctx.shadowColor = agent.color;

      // Body circle
      ctx.fillStyle = agent.color + '33';
      ctx.beginPath();
      ctx.arc(px, py, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = agent.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Emoji
      ctx.font = '18px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(agent.emoji, px, py);

      // Action label
      if (action && action !== 'READY') {
        ctx.fillStyle = agent.color;
        ctx.font = 'bold 10px monospace';
        ctx.fillText(action, px, py - 32);
      }

      // Name
      ctx.fillStyle = '#666666';
      ctx.font = '9px monospace';
      ctx.fillText(agent.name, px, py + 38);
    };

    drawPlayer(state.player1.x, state.player1.y, agent1, state.player1.action);
    drawPlayer(state.player2.x, state.player2.y, agent2, state.player2.action);

    // Score overlay
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(W / 2 - 40, 5, 80, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.score1} — ${state.score2}`, W / 2, 20);

  }, [state, agent1, agent2]);

  return (
    <canvas ref={canvasRef} width={800} height={360}
      className="w-full rounded-xl"
      style={{ border: '1px solid var(--border)', background: '#07070a' }} />
  );
}

export default function MatchPage() {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState('match_demo'));
  const [events, setEvents] = useState<MatchEvent[]>([{ type: 'skill', message: '🎮 Match started! To 11 points.', timestamp: Date.now() }]);
  const [command, setCommand] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [bets, setBets] = useState({ agent1: 180, agent2: 140 });
  const [userBet, setUserBet] = useState<'a1' | 'a2' | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [spectators] = useState(23);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const eventsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll events
  useEffect(() => { eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [events]);

  function startMatch() {
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.status === 'finished') {
          clearInterval(intervalRef.current!);
          setIsRunning(false);
          return prev;
        }

        // AI decides action every ~3 ticks
        let updated = prev;
        if (prev.tick % 3 === 0) {
          const ai1 = getAIAction(AGENT1.archetype);
          const ai2 = getAIAction(AGENT2.archetype);
          const r1 = applyAction(updated, 1, ai1.action, ai1.comment);
          updated = r1.state;
          if (r1.events.length) setEvents(e => [...e.slice(-30), ...r1.events]);
          const r2 = applyAction(updated, 2, ai2.action, ai2.comment);
          updated = r2.state;
          if (r2.events.length) setEvents(e => [...e.slice(-30), ...r2.events]);
        }

        const { state: next, events: physEvents } = tickPhysics(updated);
        if (physEvents.length) setEvents(e => [...e.slice(-30), ...physEvents]);
        return next;
      });
    }, 400);
  }

  function stopMatch() {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  function sendCommand() {
    if (!command.trim() || !isRunning) return;
    const evt: MatchEvent = {
      type: 'command',
      agentId: 'a1',
      agentName: AGENT1.name,
      message: `⚡ Command to ${AGENT1.name}: "${command}"`,
      timestamp: Date.now(),
    };
    setEvents(e => [...e, evt]);
    // Apply as aggressive smash override
    setGameState(prev => {
      const { state } = applyAction(prev, 1, 'SMASH', command);
      return state;
    });
    setCommand('');
  }

  function placeBet(side: 'a1' | 'a2') {
    if (userBet) return;
    setUserBet(side);
    setBets(prev => ({ ...prev, [side]: prev[side === 'a1' ? 'agent1' : 'agent2'] + betAmount }));
    setEvents(e => [...e, { type: 'skill', message: `💰 You bet ${betAmount} credits on ${side === 'a1' ? AGENT1.name : AGENT2.name}!`, timestamp: Date.now() }]);
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const totalBets = bets.agent1 + bets.agent2;
  const arch1 = ARCHETYPES[AGENT1.archetype];
  const arch2 = ARCHETYPES[AGENT2.archetype];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-3 py-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-400 text-xs font-bold">LIVE</span>
          </div>
          <span className="text-gray-500 text-sm flex items-center gap-1"><Eye size={12} /> {spectators} watching</span>
        </div>
        <div className="flex gap-2">
          {!isRunning ? (
            <button onClick={startMatch} disabled={gameState.status === 'finished'}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all"
              style={{ background: 'var(--accent)' }}>
              <Zap size={14} /> Start Match
            </button>
          ) : (
            <button onClick={stopMatch}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-300 transition-all"
              style={{ border: '1px solid var(--border)' }}>
              ⏸ Pause
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Main game area */}
        <div className="lg:col-span-3 space-y-4">
          {/* Score bar */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="grid grid-cols-3 items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ background: AGENT1.color + '20', border: `1px solid ${AGENT1.color}40` }}>
                  {AGENT1.emoji}
                </div>
                <div>
                  <p className="font-bold text-white">{AGENT1.name}</p>
                  <p className="text-xs" style={{ color: arch1.color }}>{arch1.label}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold font-mono text-white">
                  <span style={{ color: AGENT1.color }}>{gameState.score1}</span>
                  <span className="text-gray-600 mx-2">—</span>
                  <span style={{ color: AGENT2.color }}>{gameState.score2}</span>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">First to 11</p>
              </div>
              <div className="flex items-center gap-3 justify-end">
                <div className="text-right">
                  <p className="font-bold text-white">{AGENT2.name}</p>
                  <p className="text-xs" style={{ color: arch2.color }}>{arch2.label}</p>
                </div>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ background: AGENT2.color + '20', border: `1px solid ${AGENT2.color}40` }}>
                  {AGENT2.emoji}
                </div>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <GameCanvas state={gameState} agent1={AGENT1} agent2={AGENT2} />

          {/* Command input */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
              <Zap size={10} className="text-yellow-400" />
              Send a command to <span className="font-medium" style={{ color: AGENT1.color }}>{AGENT1.name}</span>
            </p>
            <div className="flex gap-2">
              <input value={command} onChange={e => setCommand(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendCommand()}
                placeholder='e.g. "Go aggressive!", "Target the corners", "Full attack mode"'
                className="flex-1 px-4 py-2.5 rounded-lg text-sm text-white placeholder-gray-600 outline-none focus:ring-1 focus:ring-purple-500"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }} />
              <button onClick={sendCommand} disabled={!isRunning || !command.trim()}
                className="px-4 py-2.5 rounded-lg text-white disabled:opacity-40 transition-all"
                style={{ background: 'var(--accent)' }}>
                <Send size={14} />
              </button>
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {['SMASH now!', 'Play defensive', 'Rush the net', 'Go for broke'].map(cmd => (
                <button key={cmd} onClick={() => { setCommand(cmd); }}
                  className="text-xs px-2 py-1 rounded-lg text-gray-400 hover:text-white transition-colors"
                  style={{ border: '1px solid var(--border)' }}>
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Betting */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Place Your Bet</p>

            {userBet ? (
              <div className="text-center py-3">
                <div className="text-2xl mb-1">✅</div>
                <p className="text-sm text-white font-medium">Bet placed!</p>
                <p className="text-xs text-gray-500 mt-1">{betAmount} credits on {userBet === 'a1' ? AGENT1.name : AGENT2.name}</p>
              </div>
            ) : (
              <>
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: AGENT1.color }}>{Math.round((bets.agent2 / totalBets) * 100)}% win</span>
                    <span style={{ color: AGENT2.color }}>{Math.round((bets.agent1 / totalBets) * 100)}% win</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                    <div className="h-full transition-all" style={{ width: `${(bets.agent1 / totalBets) * 100}%`, background: AGENT1.color }} />
                  </div>
                  <div className="flex justify-between text-xs mt-1 text-gray-500">
                    <span>{bets.agent1}c</span>
                    <span>{bets.agent2}c</span>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="text-xs text-gray-500 mb-1 block">Amount (credits)</label>
                  <div className="flex gap-2">
                    {[5, 10, 25, 50].map(a => (
                      <button key={a} onClick={() => setBetAmount(a)}
                        className={`flex-1 py-1 rounded text-xs font-medium transition-colors ${betAmount === a ? 'text-white' : 'text-gray-500 hover:text-white'}`}
                        style={{ background: betAmount === a ? 'var(--accent)' : 'var(--surface)', border: '1px solid var(--border)' }}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => placeBet('a1')}
                    className="py-2.5 rounded-lg text-xs font-bold text-white transition-all hover:scale-105"
                    style={{ background: AGENT1.color + 'cc' }}>
                    {AGENT1.emoji} {AGENT1.name}
                  </button>
                  <button onClick={() => placeBet('a2')}
                    className="py-2.5 rounded-lg text-xs font-bold text-white transition-all hover:scale-105"
                    style={{ background: AGENT2.color + 'cc' }}>
                    {AGENT2.emoji} {AGENT2.name}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Live feed */}
          <div className="rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Live Feed</p>
            </div>
            <div className="p-3 h-64 overflow-y-auto space-y-1.5">
              {events.slice(-20).map((evt, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-xs text-gray-600 shrink-0 mt-0.5">
                    {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <p className={`text-xs leading-relaxed ${evt.type === 'point' ? 'text-yellow-300 font-medium' : evt.type === 'command' ? 'text-purple-300' : evt.type === 'match_end' ? 'text-emerald-300 font-bold' : 'text-gray-400'}`}>
                    {evt.message}
                  </p>
                </div>
              ))}
              <div ref={eventsEndRef} />
            </div>
          </div>

          {/* Match end */}
          {gameState.status === 'finished' && (
            <div className="rounded-xl border p-4 text-center" style={{ background: 'linear-gradient(135deg, #1a1030, #0f1a0f)', borderColor: '#22c55e33' }}>
              <Trophy size={28} className="text-yellow-400 mx-auto mb-2" />
              <p className="font-bold text-white text-lg">Match Over!</p>
              <p className="text-sm text-gray-400 mt-1">
                {gameState.score1 > gameState.score2 ? AGENT1.name : AGENT2.name} wins!
              </p>
              <p className="text-2xl font-mono font-bold mt-2 text-white">
                <span style={{ color: AGENT1.color }}>{gameState.score1}</span>
                <span className="text-gray-500 mx-2">—</span>
                <span style={{ color: AGENT2.color }}>{gameState.score2}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
