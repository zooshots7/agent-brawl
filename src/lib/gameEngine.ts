// Pure game logic — runs on the server (Socket.io server)
// Simulates badminton physics and processes agent actions

import { GameState, MatchEvent } from '@/types';

const COURT_WIDTH = 100;
const COURT_HEIGHT = 100;
const BALL_SPEED = 8;

export function createInitialState(matchId: string): GameState {
  return {
    matchId,
    score1: 0,
    score2: 0,
    ball: { x: 50, y: 30, vx: (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED, vy: 4 },
    player1: { x: 25, y: 80, action: 'READY' },
    player2: { x: 75, y: 80, action: 'READY' },
    lastEvent: 'Match started',
    tick: 0,
    status: 'playing',
  };
}

export function applyAction(
  state: GameState,
  agent: 1 | 2,
  action: string,
  comment: string,
): { state: GameState; events: MatchEvent[] } {
  const events: MatchEvent[] = [];
  const s = { ...state };
  const player = agent === 1 ? s.player1 : s.player2;

  player.action = action.toUpperCase().trim();

  const actionEffects: Record<string, () => void> = {
    SMASH: () => {
      if (agent === 1 && s.ball.x < 55) { s.ball.vx = BALL_SPEED * 1.5; s.ball.vy = -3; }
      if (agent === 2 && s.ball.x > 45) { s.ball.vx = -BALL_SPEED * 1.5; s.ball.vy = -3; }
    },
    RUSH: () => {
      player.x = agent === 1 ? Math.min(player.x + 10, 48) : Math.max(player.x - 10, 52);
    },
    BLOCK: () => {
      if (agent === 1 && s.ball.x < 50 && Math.abs(s.ball.x - player.x) < 15) {
        s.ball.vx = -s.ball.vx * 0.8;
      }
      if (agent === 2 && s.ball.x > 50 && Math.abs(s.ball.x - player.x) < 15) {
        s.ball.vx = -s.ball.vx * 0.8;
      }
    },
    COUNTER: () => {
      if (agent === 1 && s.ball.vx < 0) { s.ball.vx = BALL_SPEED; s.ball.vy = -5; }
      if (agent === 2 && s.ball.vx > 0) { s.ball.vx = -BALL_SPEED; s.ball.vy = -5; }
    },
    LOFT: () => {
      s.ball.vy = -BALL_SPEED * 1.2;
      s.ball.vx = agent === 1 ? BALL_SPEED * 0.5 : -BALL_SPEED * 0.5;
    },
    DRIVE: () => {
      if (agent === 1) { s.ball.vx = BALL_SPEED * 1.2; s.ball.vy = 2; }
      else { s.ball.vx = -BALL_SPEED * 1.2; s.ball.vy = 2; }
    },
    SPIN: () => {
      s.ball.vx = -s.ball.vx;
      s.ball.vy = -s.ball.vy * 0.5;
    },
    FEINT: () => {
      s.ball.vx = agent === 1 ? BALL_SPEED * 0.8 : -BALL_SPEED * 0.8;
      s.ball.vy = 1;
    },
    POSITION: () => {
      player.x = agent === 1 ? 25 : 75;
    },
  };

  actionEffects[player.action]?.();

  if (comment) {
    events.push({
      type: 'skill',
      agentId: agent === 1 ? state.matchId + '_1' : state.matchId + '_2',
      message: comment,
      timestamp: Date.now(),
    });
  }

  return { state: s, events };
}

export function tickPhysics(state: GameState): { state: GameState; events: MatchEvent[] } {
  const events: MatchEvent[] = [];
  const s = JSON.parse(JSON.stringify(state)) as GameState;

  // Move ball
  s.ball.x += s.ball.vx * 0.4;
  s.ball.y += s.ball.vy * 0.4;

  // Gravity
  s.ball.vy += 0.3;

  // Bounce off top
  if (s.ball.y < 5) { s.ball.y = 5; s.ball.vy = Math.abs(s.ball.vy); }

  // Bounce off sides (out of bounds = point)
  if (s.ball.x <= 2) {
    // Point for player 2
    s.score2 += 1;
    events.push({ type: 'point', message: `🎯 Point! Agent 2 scores! (${s.score1} — ${s.score2})`, timestamp: Date.now() });
    Object.assign(s.ball, { x: 50, y: 25, vx: -BALL_SPEED, vy: 3 });
    s.player1.x = 25; s.player2.x = 75;
  } else if (s.ball.x >= 98) {
    // Point for player 1
    s.score1 += 1;
    events.push({ type: 'point', message: `🎯 Point! Agent 1 scores! (${s.score1} — ${s.score2})`, timestamp: Date.now() });
    Object.assign(s.ball, { x: 50, y: 25, vx: BALL_SPEED, vy: 3 });
    s.player1.x = 25; s.player2.x = 75;
  }

  // Hit ground (bounces)
  if (s.ball.y >= 88) {
    s.ball.y = 88;
    s.ball.vy = -Math.abs(s.ball.vy) * 0.7;
    if (Math.abs(s.ball.vy) < 1) s.ball.vy = -3;
  }

  // Net collision
  if (s.ball.x > 48 && s.ball.x < 52 && s.ball.y > 40) {
    s.ball.vx = -s.ball.vx * 0.6;
    s.ball.vy = -Math.abs(s.ball.vy);
  }

  // Check win condition
  const winScore = s.matchId.includes('demo') ? 5 : 11;
  if (s.score1 >= winScore) {
    s.status = 'finished';
    events.push({ type: 'match_end', message: '🏆 Agent 1 wins the match!', timestamp: Date.now() });
  } else if (s.score2 >= winScore) {
    s.status = 'finished';
    events.push({ type: 'match_end', message: '🏆 Agent 2 wins the match!', timestamp: Date.now() });
  }

  s.tick += 1;
  return { state: s, events };
}
