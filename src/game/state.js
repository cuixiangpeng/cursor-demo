import { TILE_SIZE, WORLD_COLS, WORLD_ROWS, GAME_CONFIG } from "../core/assets.js";
import { LEVEL1 } from "./map/level1.js";
import { createPlayerTank, createEnemyTank, createBase } from "./entities/tank.js";

export function createInitialGameState({ width, height }) {
  const worldWidth = WORLD_COLS * TILE_SIZE;
  const worldHeight = WORLD_ROWS * TILE_SIZE;

  const state = {
    state: "menu", // menu | playing | paused | gameover | victory
    worldWidth,
    worldHeight,
    tiles: [],
    tanks: [],
    bullets: [],
    explosions: [],
    playerId: null,
    baseId: null,
    enemyTotal: GAME_CONFIG.enemy.total,
    enemiesSpawned: 0,
    enemiesDestroyed: 0,
    enemySpawnTimer: 0,
    playerLives: GAME_CONFIG.player.maxLives,
    score: 0,
    lastFireTime: 0,
  };

  loadLevel1(state);

  return state;
}

export function loadLevel1(game) {
  game.tiles = [];
  game.tanks = [];
  game.bullets = [];
  game.explosions = [];
  game.enemiesSpawned = 0;
  game.enemiesDestroyed = 0;
  game.enemySpawnTimer = 0;

  let playerSpawn = null;
  const enemySpawns = [];
  let basePos = null;

  for (let row = 0; row < LEVEL1.length; row++) {
    const line = LEVEL1[row];
    const tileRow = [];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      let type = "empty";

      if (ch === "1") type = "brick";
      else if (ch === "2") type = "steel";
      else if (ch === "3") type = "grass";
      else if (ch === "4") type = "water";
      else if (ch === "B") {
        type = "base";
        basePos = { x: col * TILE_SIZE, y: row * TILE_SIZE };
      } else if (ch === "P") {
        type = "empty";
        playerSpawn = { x: col * TILE_SIZE, y: row * TILE_SIZE };
      } else if (ch === "E") {
        type = "empty";
        enemySpawns.push({ x: col * TILE_SIZE, y: row * TILE_SIZE });
      }

      tileRow.push({
        type,
        row,
        col,
      });
    }
    game.tiles.push(tileRow);
  }

  if (basePos) {
    const base = createBase(basePos.x, basePos.y);
    game.baseId = base.id;
    game.tanks.push(base);
  }

  if (playerSpawn) {
    const player = createPlayerTank(playerSpawn.x, playerSpawn.y);
    game.playerId = player.id;
    game.tanks.push(player);
  }

  game.enemySpawns = enemySpawns;
}


