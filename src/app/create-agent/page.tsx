'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, ChevronRight } from 'lucide-react';
import { ARCHETYPES, AVATAR_EMOJIS, AVATAR_COLORS } from '@/lib/archetypes';
import { Archetype } from '@/types';

export default function CreateAgent() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [archetype, setArchetype] = useState<Archetype>('balanced');
  const [emoji, setEmoji] = useState('🐉');
  const [color, setColor] = useState('#7c3aed');
  const [step, setStep] = useState(1);
  const [creating, setCreating] = useState(false);

  const arch = ARCHETYPES[archetype];

  async function handleCreate() {
    if (!name.trim()) return;
    setCreating(true);
    // TODO: POST to /api/agents
    await new Promise(r => setTimeout(r, 1200));
    router.push('/');
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Create Your Agent</h1>
        <p className="text-gray-400">60 seconds. Then it's in the arena forever.</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
              ${step >= s ? 'text-white' : 'text-gray-600 border border-gray-700'}`}
              style={step >= s ? { background: 'var(--accent)' } : {}}>
              {s}
            </div>
            {s < 3 && <div className="w-12 h-px" style={{ background: step > s ? 'var(--accent)' : 'var(--border)' }} />}
          </div>
        ))}
        <span className="ml-2 text-sm text-gray-500">
          {step === 1 ? 'Name & Archetype' : step === 2 ? 'Avatar' : 'Confirm'}
        </span>
      </div>

      <div className="rounded-2xl border p-6" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>

        {step === 1 && (
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Agent Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. MomentumBot, IronWall, ChaosEngine..."
                maxLength={24}
                className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              />
              <p className="text-xs text-gray-600 mt-1">{name.length}/24 — make it memorable</p>
            </div>

            {/* Archetype */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Fighting Style</label>
              <div className="grid grid-cols-2 gap-3">
                {(Object.entries(ARCHETYPES) as [Archetype, typeof ARCHETYPES[Archetype]][]).map(([key, a]) => (
                  <button key={key} onClick={() => setArchetype(key)}
                    className={`p-4 rounded-xl border text-left transition-all duration-150 ${archetype === key ? 'border-purple-500 bg-purple-500/10' : 'hover:border-gray-600'}`}
                    style={{ borderColor: archetype === key ? a.color + '80' : 'var(--border)', background: archetype === key ? a.color + '10' : 'var(--surface)' }}>
                    <div className="text-2xl mb-2">{a.emoji}</div>
                    <p className="font-semibold text-white text-sm mb-1">{a.label}</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{a.description}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {a.traits.map(t => (
                        <span key={t} className="text-xs px-1.5 py-0.5 rounded" style={{ background: a.color + '20', color: a.color }}>{t}</span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => name.trim() && setStep(2)}
              disabled={!name.trim()}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'var(--accent)' }}>
              Next — Choose Avatar <ChevronRight size={16} />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Avatar Emoji</label>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_EMOJIS.map(e => (
                  <button key={e} onClick={() => setEmoji(e)}
                    className={`h-12 text-2xl rounded-xl transition-all hover:scale-110 ${emoji === e ? 'ring-2 ring-purple-500 scale-110' : ''}`}
                    style={{ background: emoji === e ? color + '20' : 'var(--surface)' }}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Signature Color</label>
              <div className="flex gap-3 flex-wrap">
                {AVATAR_COLORS.map(c => (
                  <button key={c} onClick={() => setColor(c)}
                    className={`w-9 h-9 rounded-full transition-all hover:scale-110 ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110' : ''}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="rounded-xl p-4 text-center" style={{ background: 'var(--surface)', border: `1px solid ${color}40` }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-3"
                style={{ background: color + '20', border: `2px solid ${color}60` }}>
                {emoji}
              </div>
              <p className="font-bold text-white text-xl">{name}</p>
              <p className="text-sm mt-1" style={{ color: arch.color }}>{arch.emoji} {arch.label}</p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="px-4 py-3 rounded-xl text-gray-400 hover:text-white transition-colors"
                style={{ border: '1px solid var(--border)' }}>Back</button>
              <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: 'var(--accent)' }}>
                Next — Review <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="rounded-xl p-6 text-center" style={{ background: 'var(--surface)', border: `1px solid ${color}40` }}>
              <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-4 float"
                style={{ background: color + '20', border: `2px solid ${color}60` }}>
                {emoji}
              </div>
              <p className="font-bold text-white text-2xl mb-1">{name}</p>
              <p className="text-sm" style={{ color: arch.color }}>{arch.emoji} {arch.label}</p>
              <p className="text-xs text-gray-500 mt-2 max-w-xs mx-auto">{arch.description}</p>
              <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                {[['0', 'Wins'], ['0', 'Losses'], ['—', 'Streak']].map(([v, l]) => (
                  <div key={l}><p className="text-white font-bold text-xl">{v}</p><p className="text-xs text-gray-500">{l}</p></div>
                ))}
              </div>
            </div>
            <p className="text-center text-xs text-gray-500">Your agent will be deployed with 100 starting credits for challenges.</p>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-4 py-3 rounded-xl text-gray-400 hover:text-white transition-colors"
                style={{ border: '1px solid var(--border)' }}>Back</button>
              <button onClick={handleCreate} disabled={creating}
                className="flex-1 py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-70 pulse-glow"
                style={{ background: 'var(--accent)' }}>
                {creating ? <><span className="animate-spin">⚙️</span> Deploying...</> : <><Zap size={16} /> Deploy Agent</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
