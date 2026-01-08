import { renderScene } from "../game/render.js";
import { stepGame } from "../game/update.js";

export function createGameLoop({ ctx, canvas, game, input, onStats }) {
  let lastTime = 0;
  let rafId = null;

  function frame(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // 秒
    lastTime = timestamp;

    const prevState = game.state;

    // 处理暂停键
    if (input.isPause() && game.state === "playing") {
      game.state = "paused";
    } else if (input.isPause() && game.state === "paused") {
      game.state = "playing";
    }

    if (game.state === "playing") {
      stepGame(game, input, dt);
    }

    renderScene(ctx, canvas, game);

    if (onStats) {
      onStats({
        lives: game.playerLives,
        score: game.score,
        enemiesRemaining: game.enemyTotal - game.enemiesDestroyed,
        state: game.state,
      });
    }

    if (game._stopLoop) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (rafId != null) return;
      lastTime = 0;
      game._stopLoop = false;
      rafId = requestAnimationFrame(frame);
    },
    stop() {
      game._stopLoop = true;
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}


