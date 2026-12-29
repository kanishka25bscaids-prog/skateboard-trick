/**
 * Skateboard Trik — HTML5 Canvas Game Engine
 * Resolution: 1280 x 720
 * Structure: Ready for two playable levels
 */

"use strict";

// ---------------------------------------------------------------------------
// 1. Canvas & Configuration Constants
// ---------------------------------------------------------------------------
const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;

const GAME_STATES = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETE: "level_complete",
  GAME_OVER: "game_over",
  VICTORY: "victory",
};

const PHYSICS = {
  gravity: 1650,          // px/s^2
  moveAccel: 2100,        // px/s^2
  maxSpeedX: 460,         // px/s
  groundFriction: 0.88,
  airDrag: 0.985,
  jumpVelocity: -680,     // px/s (ollie impulse)
  coyoteTime: 0.12,       // s
};

// ---------------------------------------------------------------------------
// 2. Two-Level Data Structure
// ---------------------------------------------------------------------------
const LEVELS = [
  {
    id: 1,
    name: "Sunset Skatepark",
    theme: {
      skyTop: "#1f2b5e",
      skyBottom: "#ff8c5a",
      ground: "#2f3542",
      stripe: "#ffd166",
      accent: "#ff6b35",
    },
    worldWidth: 3200,
    groundY: 600,
    targetScore: 1000,
    timeLimit: 90,
    spawn: { x: 140, y: 540 },
    finishX: 2980,
    ramps: [
      { x: 520, y: 540, width: 160, height: 60 },
      { x: 1180, y: 520, width: 190, height: 80 },
      { x: 2050, y: 530, width: 180, height: 70 },
    ],
    rails: [
      { x: 820, y: 500, width: 220, height: 14 },
      { x: 1580, y: 460, width: 260, height: 14 },
      { x: 2420, y: 480, width: 240, height: 14 },
    ],
    obstacles: [
      { x: 400, y: 562, width: 34, height: 38, type: "cone" },
      { x: 1060, y: 562, width: 34, height: 38, type: "cone" },
      { x: 1900, y: 556, width: 64, height: 44, type: "barrier" },
    ],
    collectibles: [
      { x: 600, y: 410, points: 100, collected: false },
      { x: 930, y: 440, points: 100, collected: false },
      { x: 1275, y: 390, points: 100, collected: false },
      { x: 1710, y: 400, points: 100, collected: false },
      { x: 2140, y: 400, points: 100, collected: false },
      { x: 2540, y: 420, points: 100, collected: false },
    ],
  },
  {
    id: 2,
    name: "Downtown Rooftops",
    theme: {
      skyTop: "#0f172a",
      skyBottom: "#2563eb",
      ground: "#1e293b",
      stripe: "#38bdf8",
      accent: "#f43f5e",
    },
    worldWidth: 3800,
    groundY: 600,
    targetScore: 2200,
    timeLimit: 105,
    spawn: { x: 140, y: 540 },
    finishX: 3560,
    ramps: [
      { x: 480, y: 520, width: 170, height: 80 },
      { x: 1080, y: 500, width: 200, height: 100 },
      { x: 1920, y: 510, width: 190, height: 90 },
      { x: 2780, y: 490, width: 210, height: 110 },
    ],
    rails: [
      { x: 740, y: 470, width: 230, height: 14 },
      { x: 1460, y: 430, width: 280, height: 14 },
      { x: 2300, y: 440, width: 260, height: 14 },
      { x: 3120, y: 450, width: 250, height: 14 },
    ],
    obstacles: [
      { x: 370, y: 556, width: 64, height: 44, type: "barrier" },
      { x: 990, y: 562, width: 34, height: 38, type: "cone" },
      { x: 1800, y: 556, width: 64, height: 44, type: "barrier" },
      { x: 2660, y: 556, width: 64, height: 44, type: "barrier" },
      { x: 3020, y: 562, width: 34, height: 38, type: "cone" },
    ],
    collectibles: [
      { x: 565, y: 390, points: 150, collected: false },
      { x: 855, y: 410, points: 150, collected: false },
      { x: 1180, y: 360, points: 150, collected: false },
      { x: 1600, y: 370, points: 150, collected: false },
      { x: 2015, y: 370, points: 150, collected: false },
      { x: 2430, y: 380, points: 150, collected: false },
      { x: 2885, y: 350, points: 150, collected: false },
      { x: 3245, y: 390, points: 150, collected: false },
    ],
  },
];

// ---------------------------------------------------------------------------
// 3. Engine & Game Variables
// ---------------------------------------------------------------------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Ensure internal resolution matches 1280 x 720
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const input = {
  left: false,
  right: false,
  jump: false,
  jumpJustPressed: false,
  trickSpin: false,
  trickFlip: false,
};

const game = {
  state: GAME_STATES.MENU,
  currentLevelIndex: 0,
  score: 0,
  highScore: 0,
  combo: 1,
  comboTimer: 0,
  timeRemaining: LEVELS[0].timeLimit,
  lives: 3,
  lastTrickName: "",
  trickMessageTimer: 0,
  cameraX: 0,
  lastTimestamp: 0,
  deltaTime: 0,
  rafId: null,
};

const player = {
  x: 140,
  y: 540,
  width: 56,
  height: 54,
  vx: 0,
  vy: 0,
  onGround: false,
  coyoteTimer: 0,
  facing: 1,
  rotation: 0,
  isTricking: false,
  activeTrick: null,
  trickTimer: 0,
  invulnerableTimer: 0,
};

// ---------------------------------------------------------------------------
// 4. Input Handling
// ---------------------------------------------------------------------------
function onKeyDown(e) {
  const code = e.code;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
    e.preventDefault();
  }

  if (code === "KeyA" || code === "ArrowLeft") input.left = true;
  if (code === "KeyD" || code === "ArrowRight") input.right = true;
  if (code === "KeyW" || code === "ArrowUp" || code === "Space") {
    if (!input.jump) input.jumpJustPressed = true;
    input.jump = true;
  }
  if (code === "KeyJ") input.trickSpin = true;
  if (code === "KeyK") input.trickFlip = true;

  if (code === "Enter" && game.state === GAME_STATES.MENU) {
    startLevel(0);
  } else if (code === "Enter" && game.state === GAME_STATES.LEVEL_COMPLETE) {
    startLevel(game.currentLevelIndex + 1);
  } else if (code === "KeyP" && (game.state === GAME_STATES.PLAYING || game.state === GAME_STATES.PAUSED)) {
    game.state = game.state === GAME_STATES.PLAYING ? GAME_STATES.PAUSED : GAME_STATES.PLAYING;
  } else if (code === "KeyR" && game.state !== GAME_STATES.MENU) {
    restartGame();
  }
}

function onKeyUp(e) {
  const code = e.code;
  if (code === "KeyA" || code === "ArrowLeft") input.left = false;
  if (code === "KeyD" || code === "ArrowRight") input.right = false;
  if (code === "KeyW" || code === "ArrowUp" || code === "Space") input.jump = false;
  if (code === "KeyJ") input.trickSpin = false;
  if (code === "KeyK") input.trickFlip = false;
}

window.addEventListener("keydown", onKeyDown);
window.addEventListener("keyup", onKeyUp);

// ---------------------------------------------------------------------------
// 5. Level Management
// ---------------------------------------------------------------------------
function getCurrentLevel() {
  return LEVELS[game.currentLevelIndex];
}

function resetCollectibles(level) {
  for (const item of level.collectibles) {
    item.collected = false;
  }
}

function startLevel(index) {
  if (index >= LEVELS.length) {
    game.state = GAME_STATES.VICTORY;
    return;
  }

  game.currentLevelIndex = index;
  const level = getCurrentLevel();
  resetCollectibles(level);

  game.timeRemaining = level.timeLimit;
  game.combo = 1;
  game.comboTimer = 0;
  game.lastTrickName = "";
  game.trickMessageTimer = 0;
  game.cameraX = 0;

  player.x = level.spawn.x;
  player.y = level.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.coyoteTimer = 0;
  player.facing = 1;
  player.rotation = 0;
  player.isTricking = false;
  player.activeTrick = null;
  player.trickTimer = 0;
  player.invulnerableTimer = 0;

  game.state = GAME_STATES.PLAYING;
}

function restartGame() {
  game.score = 0;
  game.lives = 3;
  startLevel(0);
}

// ---------------------------------------------------------------------------
// 6. Update Loop
// ---------------------------------------------------------------------------
function update(dt) {
  if (game.state !== GAME_STATES.PLAYING) {
    input.jumpJustPressed = false;
    return;
  }

  const level = getCurrentLevel();

  // Timer countdown
  game.timeRemaining -= dt;
  if (game.timeRemaining <= 0) {
    game.timeRemaining = 0;
    game.state = GAME_STATES.GAME_OVER;
    return;
  }

  // Horizontal movement
  if (input.left) {
    player.vx -= PHYSICS.moveAccel * dt;
    player.facing = -1;
  }
  if (input.right) {
    player.vx += PHYSICS.moveAccel * dt;
    player.facing = 1;
  }

  // Clamp & apply friction/drag
  player.vx = Math.max(-PHYSICS.maxSpeedX, Math.min(PHYSICS.maxSpeedX, player.vx));
  if (!input.left && !input.right) {
    player.vx *= player.onGround ? PHYSICS.groundFriction : PHYSICS.airDrag;
    if (Math.abs(player.vx) < 4) player.vx = 0;
  }

  // Coyote time
  if (player.onGround) {
    player.coyoteTimer = PHYSICS.coyoteTime;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  // Jump / Ollie
  if (input.jumpJustPressed && player.coyoteTimer > 0) {
    player.vy = PHYSICS.jumpVelocity;
    player.onGround = false;
    player.coyoteTimer = 0;
  }
  input.jumpJustPressed = false;

  // Air tricks
  if (!player.onGround && !player.isTricking) {
    if (input.trickSpin) {
      startTrick("360 Spin", 150);
    } else if (input.trickFlip) {
      startTrick("Kickflip", 200);
    }
  }

  if (player.isTricking) {
    player.trickTimer -= dt;
    player.rotation += dt * 12 * player.facing;
    if (player.trickTimer <= 0) {
      player.isTricking = false;
      player.rotation = 0;
      player.activeTrick = null;
    }
  }

  // Gravity & integration
  player.vy += PHYSICS.gravity * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // World bounds
  if (player.x < 20) {
    player.x = 20;
    player.vx = 0;
  }
  if (player.x + player.width > level.worldWidth - 20) {
    player.x = level.worldWidth - 20 - player.width;
    player.vx = 0;
  }

  // Ground collision
  player.onGround = false;
  if (player.y + player.height >= level.groundY) {
    player.y = level.groundY - player.height;
    player.vy = 0;
    player.onGround = true;
    player.rotation = 0;
    player.isTricking = false;
  }

  // Rail grinding / landing
  for (const rail of level.rails) {
    const withinX = player.x + player.width > rail.x && player.x < rail.x + rail.width;
    const fallingOntoRail =
      player.vy >= 0 &&
      player.y + player.height >= rail.y &&
      player.y + player.height <= rail.y + rail.height + 16;

    if (withinX && fallingOntoRail) {
      player.y = rail.y - player.height;
      player.vy = 0;
      player.onGround = true;
      addScore(Math.round(80 * dt));
    }
  }

  // Ramps launch boost
  for (const ramp of level.ramps) {
    const overlaps =
      player.x + player.width > ramp.x &&
      player.x < ramp.x + ramp.width &&
      player.y + player.height >= ramp.y &&
      player.y < ramp.y + ramp.height;
    if (overlaps && player.vx > 120 && player.onGround) {
      player.vy = PHYSICS.jumpVelocity * 1.12;
      player.onGround = false;
    }
  }

  // Collectibles
  for (const item of level.collectibles) {
    if (item.collected) continue;
    const dx = player.x + player.width / 2 - item.x;
    const dy = player.y + player.height / 2 - item.y;
    if (Math.hypot(dx, dy) < 42) {
      item.collected = true;
      addScore(item.points);
      showTrickBanner(`+${item.points} Token`);
    }
  }

  // Obstacles
  if (player.invulnerableTimer > 0) {
    player.invulnerableTimer -= dt;
  } else {
    for (const obs of level.obstacles) {
      if (rectsOverlap(player, obs)) {
        game.lives -= 1;
        game.combo = 1;
        player.invulnerableTimer = 1.4;
        player.vy = -340;
        player.vx = -200 * player.facing;
        if (game.lives <= 0) {
          game.state = GAME_STATES.GAME_OVER;
          return;
        }
        break;
      }
    }
  }

  // Combo & trick message timers
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 1;
  }
  if (game.trickMessageTimer > 0) {
    game.trickMessageTimer -= dt;
  }

  // Camera follow
  const targetCameraX = player.x - CANVAS_WIDTH * 0.35;
  game.cameraX = Math.max(0, Math.min(level.worldWidth - CANVAS_WIDTH, targetCameraX));

  // High score update
  if (game.score > game.highScore) {
    game.highScore = game.score;
  }

  // Finish line check
  if (player.x + player.width >= level.finishX) {
    if (game.currentLevelIndex < LEVELS.length - 1) {
      game.state = GAME_STATES.LEVEL_COMPLETE;
    } else {
      game.state = GAME_STATES.VICTORY;
    }
  }
}

function startTrick(name, points) {
  player.isTricking = true;
  player.activeTrick = name;
  player.trickTimer = 0.48;
  game.combo = Math.min(5, game.combo + 1);
  game.comboTimer = 3.5;
  addScore(points * game.combo);
  showTrickBanner(`${name}! x${game.combo}`);
}

function addScore(points) {
  game.score += points;
}

function showTrickBanner(text) {
  game.lastTrickName = text;
  game.trickMessageTimer = 1.4;
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// ---------------------------------------------------------------------------
// 7. Render Loop
// ---------------------------------------------------------------------------
function render() {
  const level = getCurrentLevel();

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, level.theme.skyTop);
  sky.addColorStop(1, level.theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle horizon skyline
  ctx.save();
  ctx.translate(-game.cameraX * 0.25, 0);
  ctx.fillStyle = "rgba(10, 15, 30, 0.28)";
  for (let x = 0; x < 2400; x += 140) {
    const h = 110 + ((x * 17) % 130);
    ctx.fillRect(x, level.groundY - h, 110, h);
  }
  ctx.restore();

  // World space
  ctx.save();
  ctx.translate(-game.cameraX, 0);

  // Ground
  ctx.fillStyle = level.theme.ground;
  ctx.fillRect(0, level.groundY, level.worldWidth, CANVAS_HEIGHT - level.groundY);
  ctx.fillStyle = level.theme.stripe;
  ctx.fillRect(0, level.groundY, level.worldWidth, 6);

  // Ramps
  for (const ramp of level.ramps) {
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(ramp.x, ramp.y + ramp.height);
    ctx.lineTo(ramp.x + ramp.width, ramp.y);
    ctx.lineTo(ramp.x + ramp.width, ramp.y + ramp.height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = level.theme.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Rails
  for (const rail of level.rails) {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(rail.x, rail.y, rail.width, rail.height);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(rail.x + 14, rail.y + rail.height, 8, level.groundY - (rail.y + rail.height));
    ctx.fillRect(
      rail.x + rail.width - 22,
      rail.y + rail.height,
      8,
      level.groundY - (rail.y + rail.height)
    );
  }

  // Obstacles
  for (const obs of level.obstacles) {
    if (obs.type === "cone") {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(obs.x + obs.width / 2, obs.y);
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
      ctx.lineTo(obs.x, obs.y + obs.height);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(obs.x + 6, obs.y + 10, obs.width - 12, 8);
    }
  }

  // Collectibles
  for (const item of level.collectibles) {
    if (item.collected) continue;
    ctx.beginPath();
    ctx.arc(item.x, item.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd166";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff7ed";
    ctx.stroke();
  }

  // Finish flag
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(level.finishX, level.groundY - 150, 8, 150);
  ctx.fillStyle = level.theme.accent;
  ctx.fillRect(level.finishX + 8, level.groundY - 150, 68, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px Segoe UI, sans-serif";
  ctx.fillText("FINISH", level.finishX + 16, level.groundY - 124);

  // Player & skateboard
  drawPlayer();

  ctx.restore();

  // HUD
  drawHUD(level);

  // State overlays
  if (game.state === GAME_STATES.MENU) {
    drawOverlay("SKATEBOARD TRIK", "2 Levels Ready — Press ENTER to Start", "#ffd166");
  } else if (game.state === GAME_STATES.PAUSED) {
    drawOverlay("PAUSED", "Press P to Resume  |  Press R to Restart", "#ffffff");
  } else if (game.state === GAME_STATES.LEVEL_COMPLETE) {
    drawOverlay(
      `LEVEL ${level.id} COMPLETE!`,
      `Score: ${game.score}  —  Press ENTER for Level ${level.id + 1}`,
      "#4ade80"
    );
  } else if (game.state === GAME_STATES.GAME_OVER) {
    drawOverlay("GAME OVER", `Final Score: ${game.score}  —  Press R to Restart`, "#f87171");
  } else if (game.state === GAME_STATES.VICTORY) {
    drawOverlay(
      "ALL LEVELS CLEARED!",
      `Final Score: ${game.score}  |  High Score: ${game.highScore}  —  Press R to Play Again`,
      "#ffd166"
    );
  }
}

function drawPlayer() {
  if (player.invulnerableTimer > 0 && Math.floor(player.invulnerableTimer * 12) % 2 === 0) {
    return;
  }

  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
  ctx.rotate(player.rotation);

  // Skateboard deck
  ctx.fillStyle = "#ff6b35";
  ctx.fillRect(-30, 18, 60, 8);
  // Wheels
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(-18, 28, 5, 0, Math.PI * 2);
  ctx.arc(18, 28, 5, 0, Math.PI * 2);
  ctx.fill();

  // Skater body
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-10, -8, 20, 26);
  // Head
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(0, -18, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHUD(level) {
  ctx.fillStyle = "rgba(10, 15, 30, 0.55)";
  ctx.fillRect(16, 16, CANVAS_WIDTH - 32, 54);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 20px Segoe UI, sans-serif";
  ctx.fillText(`Level ${level.id}: ${level.name}`, 32, 50);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166";
  ctx.fillText(`Score: ${game.score}`, CANVAS_WIDTH / 2 - 80, 50);
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(`Combo: x${game.combo}`, CANVAS_WIDTH / 2 + 80, 50);

  ctx.textAlign = "right";
  ctx.fillText(`Lives: ${game.lives}   Time: ${Math.ceil(game.timeRemaining)}s`, CANVAS_WIDTH - 32, 50);
  ctx.textAlign = "left";

  if (game.trickMessageTimer > 0 && game.lastTrickName) {
    ctx.textAlign = "center";
    ctx.font = "bold 28px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffd166";
    ctx.fillText(game.lastTrickName, CANVAS_WIDTH / 2, 120);
    ctx.textAlign = "left";
  }
}

function drawOverlay(title, subtitle, accentColor) {
  ctx.fillStyle = "rgba(10, 15, 30, 0.72)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.textAlign = "center";
  ctx.fillStyle = accentColor;
  ctx.font = "bold 64px Segoe UI, sans-serif";
  ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "24px Segoe UI, sans-serif";
  ctx.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 34);
  ctx.textAlign = "left";
}

// ---------------------------------------------------------------------------
// 8. Main Game Loop Initialization
// ---------------------------------------------------------------------------
function gameLoop(timestamp) {
  if (!game.lastTimestamp) game.lastTimestamp = timestamp;
  const rawDt = (timestamp - game.lastTimestamp) / 1000;
  game.deltaTime = Math.min(rawDt, 0.05); // Cap dt for stability
  game.lastTimestamp = timestamp;

  update(game.deltaTime);
  render();

  game.rafId = requestAnimationFrame(gameLoop);
}

function init() {
  game.state = GAME_STATES.MENU;
  game.rafId = requestAnimationFrame(gameLoop);
}

init();
