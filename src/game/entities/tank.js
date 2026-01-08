import { TILE_SIZE, GAME_CONFIG } from "../../core/assets.js";

let nextId = 1;

export function createBase(x, y) {
  return {
    id: nextId++,
    kind: "base",
    x,
    y,
    w: TILE_SIZE * 2,
    h: TILE_SIZE,
    hp: 1,
    faction: "player",
    alive: true,
  };
}

export function createPlayerTank(x, y) {
  return {
    id: nextId++,
    kind: "tank",
    faction: "player",
    x,
    y,
    w: TILE_SIZE,
    h: TILE_SIZE,
    dir: "up",
    speed: GAME_CONFIG.player.speed,
    fireCooldown: 0,
    canFire: true,
    maxBullets: GAME_CONFIG.player.maxBullets,
    bulletsActive: 0,
    hp: 1,
    alive: true,
    ai: null,
  };
}

export function createEnemyTank(x, y) {
  return {
    id: nextId++,
    kind: "tank",
    faction: "enemy",
    x,
    y,
    w: TILE_SIZE,
    h: TILE_SIZE,
    dir: "down",
    speed: GAME_CONFIG.enemy.speed,
    fireCooldown: 0,
    canFire: true,
    maxBullets: 1,
    bulletsActive: 0,
    hp: 1,
    alive: true,
    ai: {
      changeDirTimer: 0,
      fireTimer: 0,
    },
  };
}

export function createBullet(owner, dir, speed) {
  const size = 8;
  let bx = owner.x + owner.w / 2 - size / 2;
  let by = owner.y + owner.h / 2 - size / 2;

  const offset = TILE_SIZE / 2;
  if (dir === "up") by -= offset;
  else if (dir === "down") by += offset;
  else if (dir === "left") bx -= offset;
  else if (dir === "right") bx += offset;

  return {
    id: nextId++,
    kind: "bullet",
    faction: owner.faction,
    x: bx,
    y: by,
    w: size,
    h: size,
    dir,
    speed,
    alive: true,
    ownerId: owner.id,
  };
}


