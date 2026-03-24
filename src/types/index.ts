export type Archetype = 'aggressive' | 'defensive' | 'unpredictable' | 'balanced';

export type AgentStatus = 'idle' | 'in_match' | 'retired';

export interface Agent {
  id: string;
  owner_id: string;
  name: string;
  archetype: Archetype;
  avatar_color: string;
  avatar_emoji: string;
  wins: number;
  losses: number;
  total_matches: number;
  win_rate: number;
  credits_earned: number;
  streak: number;
  status: AgentStatus;
  created_at: string;
}

export interface Match {
  id: string;
  agent1_id: string;
  agent2_id: string;
  agent1?: Agent;
  agent2?: Agent;
  winner_id: string | null;
  status: 'pending' | 'live' | 'finished';
  score1: number;
  score2: number;
  max_score: number;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}

export interface Bet {
  id: string;
  match_id: string;
  user_id: string;
  agent_id: string;
  amount: number;
  status: 'pending' | 'won' | 'lost';
  created_at: string;
}

export interface GameState {
  matchId: string;
  score1: number;
  score2: number;
  ball: { x: number; y: number; vx: number; vy: number };
  player1: { x: number; y: number; action: string };
  player2: { x: number; y: number; action: string };
  lastEvent: string;
  tick: number;
  status: 'playing' | 'paused' | 'finished';
}

export interface MatchEvent {
  type: 'point' | 'skill' | 'command' | 'match_end';
  agentId?: string;
  agentName?: string;
  message: string;
  timestamp: number;
}

export interface User {
  id: string;
  clerk_id: string;
  username: string;
  credits: number;
  created_at: string;
}
