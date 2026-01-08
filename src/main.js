import { createInputManager } from "./core/input.js";
import { createGameLoop } from "./core/loop.js";
import { createInitialGameState } from "./game/state.js";
import { updateHud, bindUi } from "./ui/hud.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const input = createInputManager(window);
const game = createInitialGameState({ width: canvas.width, height: canvas.height });

let loop = null;

function setStatus(text) {
  const el = document.getElementById("hud-status");
  if (el) el.textContent = text;
}

function startGame(reset = false) {
  if (reset) {
    Object.assign(game, createInitialGameState({ width: canvas.width, height: canvas.height }));
  }
  game.state = "playing";
  setStatus("战斗中");
}

function pauseGame() {
  if (game.state === "playing") {
    game.state = "paused";
    setStatus("已暂停");
  } else if (game.state === "paused") {
    game.state = "playing";
    setStatus("战斗中");
  }
}

function restartGame() {
  Object.assign(game, createInitialGameState({ width: canvas.width, height: canvas.height }));
  game.state = "playing";
  setStatus("战斗中");
}

loop = createGameLoop({
  ctx,
  canvas,
  game,
  input,
  onStats: (stats) => {
    updateHud(stats);
  },
});

bindUi({
  startGame: () => {
    if (game.state === "menu" || game.state === "gameover" || game.state === "victory") {
      restartGame();
    } else {
      startGame(false);
    }
  },
  pauseGame,
  restartGame: () => {
    restartGame();
  },
  getGameState: () => game.state,
});

setStatus("就绪");
loop.start();


