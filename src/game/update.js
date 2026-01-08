import { TILE_SIZE, WORLD_COLS, WORLD_ROWS, GAME_CONFIG } from "../core/assets.js";
import { createEnemyTank, createBullet } from "./entities/tank.js";

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function isBlockedTile(tile) {
  return tile.type === "brick" || tile.type === "steel" || tile.type === "water" || tile.type === "base";
}

function getTileAt(game, x, y) {
  const col = Math.floor(x / TILE_SIZE);
  const row = Math.floor(y / TILE_SIZE);
  if (row < 0 || row >= WORLD_ROWS || col < 0 || col >= WORLD_COLS) return null;
  return game.tiles[row][col];
}

function collideWithTiles(game, entity, nx, ny) {
  const bounds = {
    x: nx,
    y: ny,
    w: entity.w,
    h: entity.h,
  };

  const corners = [
    { x: bounds.x, y: bounds.y },
    { x: bounds.x + bounds.w, y: bounds.y },
    { x: bounds.x, y: bounds.y + bounds.h },
    { x: bounds.x + bounds.w, y: bounds.y + bounds.h },
  ];

  for (const c of corners) {
    const tile = getTileAt(game, c.x, c.y);
    if (tile && isBlockedTile(tile)) {
      return { blocked: true, tile };
    }
  }

  return { blocked: false, tile: null };
}

function spawnEnemyIfNeeded(game, dt) {
  if (game.enemiesSpawned >= game.enemyTotal) return;
  if (!game.enemySpawns || game.enemySpawns.length === 0) return;

  const enemiesOnField = game.tanks.filter((t) => t.kind === "tank" && t.faction === "enemy" && t.alive).length;
  if (enemiesOnField >= GAME_CONFIG.enemy.maxOnField) return;

  game.enemySpawnTimer -= dt;
  if (game.enemySpawnTimer > 0) return;

  const spawn = game.enemySpawns[Math.floor(Math.random() * game.enemySpawns.length)];
  const enemy = createEnemyTank(spawn.x, spawn.y);
  game.tanks.push(enemy);
  game.enemiesSpawned++;
  game.enemySpawnTimer = GAME_CONFIG.enemy.spawnInterval;
}

function updatePlayer(game, input, dt) {
  const player = game.tanks.find((t) => t.id === game.playerId && t.alive);
  if (!player) return;

  let moveX = 0;
  let moveY = 0;
  if (input.isUp()) {
    moveY = -1;
    player.dir = "up";
  } else if (input.isDown()) {
    moveY = 1;
    player.dir = "down";
  } else if (input.isLeft()) {
    moveX = -1;
    player.dir = "left";
  } else if (input.isRight()) {
    moveX = 1;
    player.dir = "right";
  }

  const speed = player.speed;
  const nx = player.x + moveX * speed * dt;
  const ny = player.y + moveY * speed * dt;

  const colRes = collideWithTiles(game, player, nx, ny);
  if (!colRes.blocked) {
    player.x = Math.max(0, Math.min(game.worldWidth - player.w, nx));
    player.y = Math.max(0, Math.min(game.worldHeight - player.h, ny));
  }

  // 射击
  player.fireCooldown -= dt;
  if (player.fireCooldown < 0) player.fireCooldown = 0;
  const bulletsActive = game.bullets.filter((b) => b.ownerId === player.id && b.alive).length;
  if (input.isFire() && player.fireCooldown === 0 && bulletsActive < player.maxBullets) {
    const bullet = createBullet(player, player.dir, GAME_CONFIG.player.bulletSpeed);
    game.bullets.push(bullet);
    player.fireCooldown = GAME_CONFIG.player.fireCooldown;
  }
}

function updateEnemyAI(game, dt) {
  for (const t of game.tanks) {
    if (t.kind !== "tank" || t.faction !== "enemy" || !t.alive) continue;
    const ai = t.ai;
    ai.changeDirTimer -= dt;
    ai.fireTimer -= dt;

    if (ai.changeDirTimer <= 0) {
      const dirs = ["up", "down", "left", "right"];
      t.dir = dirs[Math.floor(Math.random() * dirs.length)];
      ai.changeDirTimer = 1.5 + Math.random();
    }

    let moveX = 0;
    let moveY = 0;
    if (t.dir === "up") moveY = -1;
    else if (t.dir === "down") moveY = 1;
    else if (t.dir === "left") moveX = -1;
    else if (t.dir === "right") moveX = 1;

    const nx = t.x + moveX * t.speed * dt;
    const ny = t.y + moveY * t.speed * dt;
    const colRes = collideWithTiles(game, t, nx, ny);
    if (!colRes.blocked) {
      t.x = Math.max(0, Math.min(game.worldWidth - t.w, nx));
      t.y = Math.max(0, Math.min(game.worldHeight - t.h, ny));
    } else {
      ai.changeDirTimer = 0; // 下帧重新选择方向
    }

    // 射击
    t.fireCooldown -= dt;
    if (t.fireCooldown < 0) t.fireCooldown = 0;
    const bulletsActive = game.bullets.filter((b) => b.ownerId === t.id && b.alive).length;
    if (ai.fireTimer <= 0 && t.fireCooldown === 0 && bulletsActive < t.maxBullets) {
      // 简单：随机开火
      const bullet = createBullet(t, t.dir, GAME_CONFIG.enemy.bulletSpeed);
      game.bullets.push(bullet);
      t.fireCooldown = GAME_CONFIG.enemy.fireCooldown;
      ai.fireTimer = 1 + Math.random() * 2;
    }
  }
}

function updateBullets(game, dt) {
  for (const b of game.bullets) {
    if (!b.alive) continue;
    let dx = 0;
    let dy = 0;
    if (b.dir === "up") dy = -1;
    else if (b.dir === "down") dy = 1;
    else if (b.dir === "left") dx = -1;
    else if (b.dir === "right") dx = 1;

    b.x += dx * b.speed * dt;
    b.y += dy * b.speed * dt;

    if (
      b.x < -b.w ||
      b.y < -b.h ||
      b.x > game.worldWidth + b.w ||
      b.y > game.worldHeight + b.h
    ) {
      b.alive = false;
      continue;
    }

    const colRes = collideWithTiles(game, b, b.x, b.y);
    if (colRes.blocked && colRes.tile) {
      if (colRes.tile.type === "brick") {
        colRes.tile.type = "empty";
      } else if (colRes.tile.type === "base") {
        // 击中基地：游戏失败
        game.state = "gameover";
      }
      b.alive = false;
      game.explosions.push({
        x: b.x,
        y: b.y,
        t: 0,
      });
      continue;
    }

    // 碰撞坦克 / 基地
    for (const t of game.tanks) {
      if (!t.alive) continue;
      if (t.kind === "tank" || t.kind === "base") {
        if (t.faction === b.faction) continue;
        if (rectsOverlap(b, t)) {
          b.alive = false;
          t.hp -= 1;
          game.explosions.push({
            x: b.x,
            y: b.y,
            t: 0,
          });
          if (t.hp <= 0) {
            t.alive = false;
            if (t.kind === "tank" && t.faction === "enemy") {
              game.enemiesDestroyed++;
              game.score += 100;
            }
            if (t.kind === "tank" && t.faction === "player") {
              game.playerLives--;
              if (game.playerLives <= 0) {
                game.state = "gameover";
              } else {
                // 简单处理：玩家死亡后暂不重生，留给后续扩展
                game.state = "gameover";
              }
            }
            if (t.kind === "base") {
              game.state = "gameover";
            }
          }
          break;
        }
      }
    }
  }

  game.bullets = game.bullets.filter((b) => b.alive);
}

function updateExplosions(game, dt) {
  for (const ex of game.explosions) {
    ex.t += dt;
  }
  game.explosions = game.explosions.filter((ex) => ex.t < GAME_CONFIG.explosion.duration);
}

export function stepGame(game, input, dt) {
  if (game.state !== "playing") return;

  spawnEnemyIfNeeded(game, dt);
  updatePlayer(game, input, dt);
  updateEnemyAI(game, dt);
  updateBullets(game, dt);
  updateExplosions(game, dt);

  if (game.enemiesDestroyed >= game.enemyTotal) {
    game.state = "victory";
  }
}


