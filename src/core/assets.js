export const TILE_SIZE = 32;

export const WORLD_COLS = 26;
export const WORLD_ROWS = 20;

export const COLORS = {
  background: "#020617",
  grid: "rgba(15,23,42,0.7)",
  player: "#22c55e",
  playerOutline: "#166534",
  enemy: "#f97316",
  enemyOutline: "#9a3412",
  bulletPlayer: "#e5e7eb",
  bulletEnemy: "#facc15",
  brick: "#b45309",
  brickEdge: "#f97316",
  steel: "#6b7280",
  steelEdge: "#e5e7eb",
  grass: "rgba(34,197,94,0.85)",
  water: "#0ea5e9",
  base: "#fbbf24",
  baseCore: "#facc15",
  uiTextShadow: "rgba(0,0,0,0.8)",
  explosion: "#f97316",
};

export const GAME_CONFIG = {
  player: {
    speed: 120, // px per second
    bulletSpeed: 260,
    maxBullets: 1,
    fireCooldown: 0.4,
    maxLives: 3,
  },
  enemy: {
    speed: 80,
    bulletSpeed: 220,
    fireCooldown: 1.2,
    maxOnField: 4,
    total: 16,
    spawnInterval: 3.0,
  },
  bullet: {
    size: 8,
  },
  explosion: {
    duration: 0.35,
  },
};


