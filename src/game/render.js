import { TILE_SIZE, WORLD_COLS, WORLD_ROWS, COLORS, GAME_CONFIG } from "../core/assets.js";

export function renderScene(ctx, canvas, game) {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 背景
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, game.worldWidth, game.worldHeight);

  // 网格
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= WORLD_COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TILE_SIZE, 0);
    ctx.lineTo(x * TILE_SIZE, game.worldHeight);
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD_ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TILE_SIZE);
    ctx.lineTo(game.worldWidth, y * TILE_SIZE);
    ctx.stroke();
  }

  // 地图底层：水
  for (const row of game.tiles) {
    for (const tile of row) {
      const x = tile.col * TILE_SIZE;
      const y = tile.row * TILE_SIZE;
      if (tile.type === "water") {
        ctx.fillStyle = COLORS.water;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // 中层：砖墙、钢墙、基地
  for (const row of game.tiles) {
    for (const tile of row) {
      const x = tile.col * TILE_SIZE;
      const y = tile.row * TILE_SIZE;
      if (tile.type === "brick") {
        ctx.fillStyle = COLORS.brick;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = COLORS.brickEdge;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else if (tile.type === "steel") {
        ctx.fillStyle = COLORS.steel;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = COLORS.steelEdge;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else if (tile.type === "base") {
        ctx.fillStyle = COLORS.base;
        ctx.fillRect(x + 4, y + 6, TILE_SIZE * 2 - 8, TILE_SIZE - 12);
        ctx.fillStyle = COLORS.baseCore;
        ctx.fillRect(x + TILE_SIZE - 6, y + 4, 12, TILE_SIZE - 8);
      }
    }
  }

  // 坦克与基地实体
  for (const t of game.tanks) {
    if (!t.alive) continue;
    if (t.kind === "tank") {
      renderTank(ctx, t);
    } else if (t.kind === "base") {
      // 已由 tile 绘制，忽略
    }
  }

  // 子弹
  for (const b of game.bullets) {
    ctx.fillStyle = b.faction === "player" ? COLORS.bulletPlayer : COLORS.bulletEnemy;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 3);
    ctx.fill();
  }

  // 草丛遮挡层
  for (const row of game.tiles) {
    for (const tile of row) {
      if (tile.type === "grass") {
        const x = tile.col * TILE_SIZE;
        const y = tile.row * TILE_SIZE;
        ctx.fillStyle = COLORS.grass;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  // 爆炸
  for (const ex of game.explosions) {
    const t = ex.t / GAME_CONFIG.explosion.duration;
    const radius = 12 + 12 * t;
    ctx.save();
    ctx.translate(ex.x, ex.y);
    ctx.fillStyle = COLORS.explosion;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function renderTank(ctx, t) {
  const baseColor = t.faction === "player" ? COLORS.player : COLORS.enemy;
  const outline = t.faction === "player" ? COLORS.playerOutline : COLORS.enemyOutline;

  ctx.save();
  ctx.translate(t.x + t.w / 2, t.y + t.h / 2);

  let angle = 0;
  if (t.dir === "up") angle = -Math.PI / 2;
  else if (t.dir === "down") angle = Math.PI / 2;
  else if (t.dir === "left") angle = Math.PI;
  else if (t.dir === "right") angle = 0;

  ctx.rotate(angle);

  const w = t.w;
  const h = t.h;

  // 车体
  ctx.fillStyle = baseColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 3, -h / 2 + 5, w - 6, h - 10, 6);
  ctx.fill();
  ctx.stroke();

  // 炮塔
  ctx.fillStyle = "#020617";
  ctx.beginPath();
  ctx.roundRect(-w / 4, -h / 4, w / 2, h / 2, 6);
  ctx.fill();

  // 炮管
  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.roundRect(-3, -h / 2 + 4, 6, h / 2, 3);
  ctx.fill();

  ctx.restore();
}


