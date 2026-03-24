// Phaser game scene for Agent Brawl
// Runs in the browser, receives state updates via Socket.io

export const GAME_CONFIG = {
  width: 800,
  height: 400,
  backgroundColor: '#0a0a0a',
};

export interface GameRenderer {
  updateState: (state: import('@/types').GameState) => void;
  addEvent: (event: import('@/types').MatchEvent) => void;
  destroy: () => void;
}

export async function createGame(
  container: HTMLDivElement,
  agent1: { name: string; color: string; emoji: string },
  agent2: { name: string; color: string; emoji: string },
): Promise<GameRenderer> {
  const Phaser = (await import('phaser')).default;

  let gameState: import('@/types').GameState | null = null;
  let events: import('@/types').MatchEvent[] = [];

  // Graphic objects
  let ball: Phaser.GameObjects.Arc;
  let p1: Phaser.GameObjects.Container;
  let p2: Phaser.GameObjects.Container;
  let p1Action: Phaser.GameObjects.Text;
  let p2Action: Phaser.GameObjects.Text;
  let netLine: Phaser.GameObjects.Line;
  let eventTexts: Phaser.GameObjects.Text[] = [];

  class BrawlScene extends Phaser.Scene {
    constructor() { super({ key: 'BrawlScene' }); }

    create() {
      const { width, height } = this.scale;

      // Court
      this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a0a);
      this.add.rectangle(width / 2, height / 2, width - 20, height - 20).setStrokeStyle(1, 0x222222);

      // Net
      netLine = this.add.line(width / 2, 0, 0, 0, 0, height, 0x444444, 0.8).setLineWidth(2);

      // Ground line
      this.add.line(width / 2, height - 40, -width / 2, 0, width / 2, 0, 0x333333, 0.5);

      // Agent 1 (left)
      const p1Body = this.add.circle(0, 0, 24).setFillStyle(parseInt(agent1.color.slice(1), 16));
      const p1Emoji = this.add.text(0, 0, agent1.emoji, { fontSize: '20px' }).setOrigin(0.5);
      p1 = this.add.container(120, height - 70, [p1Body, p1Emoji]);

      // Agent 2 (right)
      const p2Body = this.add.circle(0, 0, 24).setFillStyle(parseInt(agent2.color.slice(1), 16));
      const p2Emoji = this.add.text(0, 0, agent2.emoji, { fontSize: '20px' }).setOrigin(0.5);
      p2 = this.add.container(width - 120, height - 70, [p2Body, p2Emoji]);

      // Name labels
      this.add.text(120, height - 105, agent1.name, {
        fontSize: '11px', color: '#888888', fontFamily: 'monospace'
      }).setOrigin(0.5);
      this.add.text(width - 120, height - 105, agent2.name, {
        fontSize: '11px', color: '#888888', fontFamily: 'monospace'
      }).setOrigin(0.5);

      // Action labels (above agents)
      p1Action = this.add.text(120, height - 140, '', {
        fontSize: '10px', color: agent1.color, fontFamily: 'monospace',
        backgroundColor: '#00000088', padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      p2Action = this.add.text(width - 120, height - 140, '', {
        fontSize: '10px', color: agent2.color, fontFamily: 'monospace',
        backgroundColor: '#00000088', padding: { x: 4, y: 2 }
      }).setOrigin(0.5);

      // Ball
      ball = this.add.circle(width / 2, height / 2 - 50, 8, 0xffffff);
      ball.setStrokeStyle(1, 0xaaaaaa);

      // Court sides label
      this.add.text(30, 20, agent1.name.toUpperCase(), {
        fontSize: '9px', color: agent1.color + '88', fontFamily: 'monospace', letterSpacing: 2
      });
      this.add.text(width - 30, 20, agent2.name.toUpperCase(), {
        fontSize: '9px', color: agent2.color + '88', fontFamily: 'monospace', letterSpacing: 2
      }).setOrigin(1, 0);
    }

    update() {
      if (!gameState) return;
      const { width, height } = this.scale;

      // Smooth ball movement
      const targetBX = (gameState.ball.x / 100) * width;
      const targetBY = (gameState.ball.y / 100) * height;
      ball.x += (targetBX - ball.x) * 0.2;
      ball.y += (targetBY - ball.y) * 0.2;

      // Player positions
      const p1TargetX = (gameState.player1.x / 100) * (width / 2);
      const p2TargetX = width / 2 + (gameState.player2.x / 100) * (width / 2);
      p1.x += (p1TargetX - p1.x) * 0.25;
      p2.x += (p2TargetX - p2.x) * 0.25;

      // Action labels
      p1Action.x = p1.x;
      p1Action.y = height - 140;
      p1Action.setText(gameState.player1.action || '');

      p2Action.x = p2.x;
      p2Action.y = height - 140;
      p2Action.setText(gameState.player2.action || '');

      // Bounce effect on score change
      if (events.length > eventTexts.length) {
        const evt = events[events.length - 1];
        const t = this.add.text(width / 2, height / 2, evt.message, {
          fontSize: '14px', color: '#ffffff', fontFamily: 'monospace',
          backgroundColor: '#00000099', padding: { x: 8, y: 4 }
        }).setOrigin(0.5).setDepth(10);
        eventTexts.push(t);
        this.tweens.add({
          targets: t, y: t.y - 40, alpha: 0, duration: 1800,
          onComplete: () => { t.destroy(); }
        });
      }
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height,
    backgroundColor: GAME_CONFIG.backgroundColor,
    parent: container,
    scene: [BrawlScene],
    audio: { noAudio: true },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  });

  return {
    updateState(state) { gameState = state; },
    addEvent(event) { events.push(event); },
    destroy() { game.destroy(true); },
  };
}
