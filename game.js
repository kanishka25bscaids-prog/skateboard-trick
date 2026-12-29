/**
 * Skateboard Trik — HTML5 Canvas Game Engine
 * Resolution: 1280 x 720 (Single-Screen 2D Skatepark Layout)
 * Structure: Two playable levels with rich sports-themed visuals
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
  fallGravityMult: 1.32,  // slightly heavier descent for realistic feel
  moveAccel: 2200,        // px/s^2
  maxSpeedX: 460,         // px/s
  groundFriction: 0.87,
  airDrag: 0.985,
  jumpVelocity: -700,     // px/s (ollie impulse)
  jumpCutMult: 0.55,      // shorter hop when releasing Space early
  coyoteTime: 0.12,       // s
};

// ---------------------------------------------------------------------------
// 2. Two-Level Single-Screen Skatepark Data
// ---------------------------------------------------------------------------
const LEVELS = [
  {
    id: 1,
    name: "Sunset Skatepark",
    theme: {
      skyTop: "#132146",
      skyMid: "#364680",
      skyBottom: "#ff7e5f",
      sunColor: "#ffe082",
      sunGlow: "rgba(255, 214, 102, 0.32)",
      cloudColor: "rgba(255, 236, 210, 0.25)",
      cityFar: "#1e2d54",
      cityNear: "#15203d",
      windowLit: "#ffd166",
      windowDim: "#263864",
      groundTop: "#4b5563",
      groundBody: "#2d3542",
      stripe: "#ffd166",
      accent: "#ff6b35",
      accentAlt: "#06d6a0",
      banner: "#ef476f",
      treeLeaf: "#2a9d8f",
      treeTrunk: "#5c4033",
    },
    groundY: 608,
    targetScore: 1000,
    tricksRequired: 0,
    minCombo: 1,
    timeLimit: 75,
    spawn: { x: 86, y: 540 },
    finishX: 1170,
    platforms: [
      { x: 350, y: 495, width: 170, height: 113, color: "#3b475c" },
      { x: 760, y: 465, width: 190, height: 143, color: "#3b475c" },
    ],
    ramps: [
      { x: 210, y: 528, width: 140, height: 80, dir: "right" },
      { x: 520, y: 518, width: 130, height: 90, dir: "left" },
      { x: 950, y: 508, width: 140, height: 100, dir: "left" },
    ],
    rails: [
      { x: 375, y: 445, width: 120, height: 12 },
      { x: 590, y: 515, width: 140, height: 12 },
      { x: 785, y: 410, width: 140, height: 12 },
    ],
    obstacles: [
      { x: 655, y: 570, width: 32, height: 38, type: "cone" },
      { x: 1045, y: 566, width: 56, height: 42, type: "barrier" },
    ],
    collectibles: [
      { x: 295, y: 455, points: 100, collected: false },
      { x: 435, y: 390, points: 100, collected: false },
      { x: 660, y: 455, points: 100, collected: false },
      { x: 855, y: 355, points: 100, collected: false },
      { x: 1015, y: 440, points: 100, collected: false },
    ],
  },
  {
    id: 2,
    name: "Downtown Rooftop Arena",
    theme: {
      skyTop: "#091124",
      skyMid: "#13294b",
      skyBottom: "#0096c7",
      sunColor: "#caf0f8",
      sunGlow: "rgba(56, 189, 248, 0.28)",
      cloudColor: "rgba(144, 224, 239, 0.16)",
      cityFar: "#10203b",
      cityNear: "#0b1629",
      windowLit: "#38bdf8",
      windowDim: "#1a2e4c",
      groundTop: "#334155",
      groundBody: "#1e293b",
      stripe: "#38bdf8",
      accent: "#f43f5e",
      accentAlt: "#a3e635",
      banner: "#f59e0b",
      treeLeaf: "#10b981",
      treeTrunk: "#3f3f46",
    },
    groundY: 608,
    targetScore: 1800,
    tricksRequired: 5,
    minCombo: 3,
    timeLimit: 85,
    spawn: { x: 86, y: 540 },
    finishX: 1170,
    platforms: [
      { x: 300, baseX: 300, y: 480, baseY: 480, width: 160, height: 128, color: "#1e2a3f", moveAxis: "y", moveAmp: 28, moveSpeed: 1.5, phase: 0 },
      { x: 560, baseX: 560, y: 425, baseY: 425, width: 180, height: 183, color: "#1e2a3f", moveAxis: "y", moveAmp: 36, moveSpeed: 1.2, phase: 2.1 },
      { x: 860, baseX: 860, y: 470, baseY: 470, width: 170, height: 138, color: "#1e2a3f", moveAxis: "x", moveAmp: 26, moveSpeed: 1.35, phase: 4.2 },
    ],
    ramps: [
      { x: 180, baseX: 180, y: 518, baseY: 518, width: 120, height: 90, dir: "right", shiftAmp: 18, shiftSpeed: 1.4, phase: 0.5 },
      { x: 460, baseX: 460, y: 498, baseY: 498, width: 100, height: 110, dir: "right", shiftAmp: 24, shiftSpeed: 1.7, phase: 1.9 },
      { x: 740, baseX: 740, y: 488, baseY: 488, width: 120, height: 120, dir: "left", shiftAmp: 22, shiftSpeed: 1.5, phase: 3.1 },
      { x: 1030, baseX: 1030, y: 518, baseY: 518, width: 110, height: 90, dir: "left", shiftAmp: 14, shiftSpeed: 1.3, phase: 4.8 },
    ],
    rails: [
      { x: 325, baseX: 325, y: 425, baseY: 425, width: 110, height: 12, moveAxis: "x", moveAmp: 30, moveSpeed: 1.6, phase: 0.2 },
      { x: 585, baseX: 585, y: 370, baseY: 370, width: 130, height: 12, moveAxis: "y", moveAmp: 22, moveSpeed: 1.4, phase: 2.0 },
      { x: 885, baseX: 885, y: 415, baseY: 415, width: 120, height: 12, moveAxis: "x", moveAmp: 36, moveSpeed: 1.8, phase: 3.6 },
    ],
    obstacles: [
      { x: 495, y: 566, width: 52, height: 42, type: "barrier" },
      { x: 790, y: 570, width: 32, height: 38, type: "cone" },
      { x: 1070, y: 570, width: 32, height: 38, type: "cone" },
    ],
    collectibles: [
      { x: 250, y: 445, points: 150, collected: false },
      { x: 380, y: 370, points: 150, collected: false },
      { x: 650, y: 315, points: 150, collected: false },
      { x: 810, y: 430, points: 150, collected: false },
      { x: 945, y: 360, points: 150, collected: false },
      { x: 1085, y: 455, points: 150, collected: false },
    ],
  },
];

// Decorative skyline & prop positions (single-screen)
const FAR_BUILDINGS = [
  { x: 0, w: 95, h: 210 },
  { x: 90, w: 120, h: 260 },
  { x: 205, w: 80, h: 185 },
  { x: 280, w: 135, h: 295 },
  { x: 410, w: 95, h: 220 },
  { x: 500, w: 140, h: 310 },
  { x: 635, w: 105, h: 245 },
  { x: 735, w: 130, h: 285 },
  { x: 860, w: 95, h: 200 },
  { x: 950, w: 145, h: 270 },
  { x: 1090, w: 110, h: 235 },
  { x: 1195, w: 90, h: 195 },
];

const NEAR_BUILDINGS = [
  { x: 24, w: 115, h: 155, cols: 3, rows: 5 },
  { x: 170, w: 95, h: 195, cols: 3, rows: 6 },
  { x: 430, w: 125, h: 175, cols: 4, rows: 5 },
  { x: 685, w: 110, h: 210, cols: 3, rows: 7 },
  { x: 970, w: 130, h: 180, cols: 4, rows: 5 },
  { x: 1135, w: 115, h: 150, cols: 3, rows: 4 },
];

// ---------------------------------------------------------------------------
// 3. Engine & Game Variables
// ---------------------------------------------------------------------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const input = {
  left: false,
  right: false,
  jump: false,
  jumpJustPressed: false,
  ollieJustPressed: false,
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
  consecutiveTricks: 0,
  levelTricksLanded: 0,
  bestComboInLevel: 1,
  trickChain: [],
  chainPoints: 0,
  achievement: "",
  achievementTimer: 0,
  timeRemaining: LEVELS[0].timeLimit,
  lives: 3,
  lastTrickName: "",
  trickFeedbackType: "info", // "success" | "fail" | "info"
  trickMessageTimer: 0,
  balance: 0, // -1 (left) to +1 (right)
  stability: 100, // 0 to 100% balance health
  failReason: "", // "time" | "lives" | "balance"
  shakeTimer: 0,
  shakeIntensity: 0,
  lastTimestamp: 0,
  deltaTime: 0,
  elapsedTime: 0,
  rafId: null,
};

const player = {
  x: 86,
  y: 554,
  width: 56,
  height: 54,
  vx: 0,
  vy: 0,
  onGround: false,
  coyoteTimer: 0,
  facing: 1,
  rotation: 0,
  surfaceAngle: 0,
  targetAngle: 0,
  leanAngle: 0,
  wheelSpin: 0,
  scaleX: 1,
  scaleY: 1,
  airPitch: 0,
  wasOnGround: true,
  isTricking: false,
  activeTrick: null,
  trickTimer: 0,
  trickDuration: 0,
  ollieActive: false,
  ollieTakeoffY: 0,
  invulnerableTimer: 0,
};

const particles = [];

function spawnDust(x, y, count = 6, color = "rgba(241, 245, 249, 0.75)") {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y - Math.random() * 4,
      vx: (Math.random() - 0.5) * 140,
      vy: -20 - Math.random() * 75,
      size: 3 + Math.random() * 4,
      life: 0.35 + Math.random() * 0.2,
      maxLife: 0.55,
      color,
    });
  }
}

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
  if (code === "KeyE" || code === "KeyO") {
    input.ollieJustPressed = true;
  }
  if (code === "KeyJ") input.trickSpin = true;
  if (code === "KeyK") input.trickFlip = true;
  if (code === "KeyL") input.trickHeel = true;
  if (code === "KeyI") input.trickGrab = true;
  if (code === "KeyU") input.trickBackflip = true;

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
  if (code === "KeyL") input.trickHeel = false;
  if (code === "KeyI") input.trickGrab = false;
  if (code === "KeyU") input.trickBackflip = false;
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
  game.consecutiveTricks = 0;
  game.levelTricksLanded = 0;
  game.bestComboInLevel = 1;
  game.trickChain = [];
  game.chainPoints = 0;
  game.achievement = "";
  game.achievementTimer = 0;
  game.balance = 0;
  game.stability = 100;
  game.failReason = "";
  game.lastTrickName = "";
  game.trickFeedbackType = "info";
  game.trickMessageTimer = 0;

  player.x = level.spawn.x;
  player.y = level.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.coyoteTimer = 0;
  player.facing = 1;
  player.rotation = 0;
  player.surfaceAngle = 0;
  player.targetAngle = 0;
  player.leanAngle = 0;
  player.wheelSpin = 0;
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
  game.elapsedTime += dt;

  if (game.state !== GAME_STATES.PLAYING) {
    input.jumpJustPressed = false;
    input.ollieJustPressed = false;
    return;
  }

  const level = getCurrentLevel();

  // Animate shifting stage geometry (moving platforms, rails & ramps in Level 2)
  updateLevelGeometry(level);

  // Timer countdown
  game.timeRemaining -= dt;
  if (game.timeRemaining <= 0) {
    game.timeRemaining = 0;
    game.failReason = "time";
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

  // Jump / Ollie (Space, W, or Up)
  if (input.jumpJustPressed && player.coyoteTimer > 0) {
    player.vy = PHYSICS.jumpVelocity;
    player.onGround = false;
    player.coyoteTimer = 0;
    // Takeoff stretch animation
    player.scaleX = 0.88;
    player.scaleY = 1.15;
    spawnDust(player.x + player.width / 2, player.y + player.height, 7);
  }
  // Variable jump height when releasing jump early while rising
  if (!input.jump && player.vy < -180) {
    player.vy *= Math.pow(PHYSICS.jumpCutMult, dt * 8);
  }
  input.jumpJustPressed = false;

  // Ollie trick takeoff (E or O while on ground or within coyote time)
  if (input.ollieJustPressed && player.coyoteTimer > 0) {
    player.vy = PHYSICS.jumpVelocity * 1.04;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.ollieActive = true;
    player.ollieTakeoffY = player.y;
    player.isTricking = true;
    player.activeTrick = "Ollie";
    player.trickDuration = 0.56;
    player.trickTimer = player.trickDuration;
    game.trickChain.push("Ollie");
    game.chainPoints += 100;
    player.scaleX = 0.86;
    player.scaleY = 1.16;
    spawnDust(player.x + player.width / 2, player.y + player.height, 8, "rgba(255, 209, 102, 0.85)");
    showTrickBanner("Ollie! Chain J/K", "info");
  }
  input.ollieJustPressed = false;

  // Air tricks (can be chained after Ollie or another completed trick)
  const canChainTrick =
    !player.onGround && (!player.isTricking || player.activeTrick === "Ollie");
  if (canChainTrick) {
    if (input.trickBackflip) {
      startTrick("Backflip", 350, 0.52);
    } else if (input.trickGrab) {
      startTrick("Indy Grab", 260, 0.44);
    } else if (input.trickHeel) {
      startTrick("Heelflip", 220, 0.4);
    } else if (input.trickFlip) {
      startTrick("Kickflip", 200, 0.4);
    } else if (input.trickSpin) {
      startTrick("360 Spin", 150, 0.42);
    }
  }

  if (player.isTricking) {
    player.trickTimer -= dt;
    const progress = Math.max(0, Math.min(1, 1 - player.trickTimer / Math.max(0.01, player.trickDuration)));
    if (player.activeTrick === "Ollie") {
      // Smooth ollie rotation: nose pops up, then levels out in mid-air
      player.rotation = -Math.sin(progress * Math.PI) * 0.58 * player.facing;
    } else if (player.activeTrick === "Kickflip") {
      player.rotation = progress * Math.PI * 2 * player.facing;
    } else if (player.activeTrick === "Heelflip") {
      player.rotation = -progress * Math.PI * 2 * player.facing;
    } else if (player.activeTrick === "Indy Grab") {
      player.rotation = Math.sin(progress * Math.PI) * 0.72 * player.facing;
    } else if (player.activeTrick === "Backflip") {
      player.rotation = -progress * Math.PI * 2 * player.facing;
    } else {
      // 360 Spin
      player.rotation = progress * Math.PI * 2 * player.facing;
    }
    if (player.trickTimer <= 0) {
      player.isTricking = false;
      player.rotation = 0;
      if (player.activeTrick !== "Ollie") {
        player.activeTrick = null;
      }
    }
  }

  // Gravity (heavier on descent for crisp, realistic landing) & integration
  const prevBottom = player.y + player.height;
  const gravMult = player.vy > 0 ? PHYSICS.fallGravityMult : 1;
  player.vy += PHYSICS.gravity * gravMult * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Single-screen horizontal bounds
  if (player.x < 16) {
    player.x = 16;
    player.vx = 0;
  }
  if (player.x + player.width > CANVAS_WIDTH - 16) {
    player.x = CANVAS_WIDTH - 16 - player.width;
    player.vx = 0;
  }

  // Ground collision
  player.onGround = false;
  player.targetAngle = 0;
  if (player.y + player.height >= level.groundY) {
    player.y = level.groundY - player.height;
    player.vy = 0;
    player.onGround = true;
    player.rotation = 0;
    player.isTricking = false;
  }

  // Elevated platform top landings (carries player with moving platforms)
  for (const plat of level.platforms) {
    const withinX = player.x + player.width - 8 > plat.x && player.x + 8 < plat.x + plat.width;
    const landing =
      player.vy >= 0 && prevBottom <= plat.y + 22 && player.y + player.height >= plat.y - 4;
    if (withinX && landing) {
      player.y = plat.y - player.height;
      player.vy = 0;
      player.onGround = true;
      if (plat.dx) {
        player.x += plat.dx;
      }
      player.rotation = 0;
      player.isTricking = false;
    }
  }

  // Rail grinding / landing (carries player with moving rails)
  for (const rail of level.rails) {
    const withinX = player.x + player.width - 6 > rail.x && player.x + 6 < rail.x + rail.width;
    const fallingOntoRail =
      player.vy >= 0 && prevBottom <= rail.y + 18 && player.y + player.height >= rail.y - 2;

    if (withinX && fallingOntoRail) {
      player.y = rail.y - player.height;
      player.vy = 0;
      player.onGround = true;
      if (rail.dx) {
        player.x += rail.dx;
      }
      addScore(Math.round(90 * dt));
    }
  }

  // Ramp slope launch boost & board alignment
  for (const ramp of level.ramps) {
    const centerX = player.x + player.width / 2;
    if (centerX >= ramp.x && centerX <= ramp.x + ramp.width) {
      const t = (centerX - ramp.x) / ramp.width;
      const slopeY =
        ramp.dir === "right"
          ? ramp.y + ramp.height * (1 - t)
          : ramp.y + ramp.height * t;

      if (player.y + player.height >= slopeY && player.vy >= 0) {
        player.y = slopeY - player.height;
        player.vy = 0;
        player.onGround = true;
        player.targetAngle =
          ramp.dir === "right"
            ? -Math.atan2(ramp.height, ramp.width)
            : Math.atan2(ramp.height, ramp.width);

        if ((ramp.dir === "right" && player.vx > 180) || (ramp.dir === "left" && player.vx < -180)) {
          if (t > 0.8 || t < 0.2) {
            player.vy = PHYSICS.jumpVelocity * 1.08;
            player.onGround = false;
          }
        }
      }
    }
  }

  // Landing squash animation, dust puff & trick chain completion check
  if (player.onGround && !player.wasOnGround) {
    player.scaleX = 1.18;
    player.scaleY = 0.82;
    spawnDust(player.x + player.width / 2, player.y + player.height, 9);

    if (game.trickChain.length > 0) {
      // Failed landing if still mid-spin (not an Ollie) or balance pushed past safe limit
      const landedBadly =
        (player.isTricking && player.activeTrick !== "Ollie") || Math.abs(game.balance) > 0.88;
      if (landedBadly) {
        game.stability = Math.max(0, game.stability - 28);
        resetCombo(`Sloppy Landing! Balance -28% (${Math.round(game.stability)}%)`);
      } else {
        const cleanLanding = Math.abs(game.balance) < 0.55;
        const perfectLanding = Math.abs(game.balance) < 0.3;
        const chainLen = game.trickChain.length;

        if (cleanLanding) {
          game.consecutiveTricks += chainLen;
          game.levelTricksLanded += chainLen;
          game.combo = Math.min(10, game.combo + chainLen);
          game.bestComboInLevel = Math.max(game.bestComboInLevel, game.combo);
          game.comboTimer = 4.5;
          game.stability = Math.min(100, game.stability + (perfectLanding ? 15 : 8));
        } else {
          // Non-clean landing resets combo multiplier
          game.combo = 1;
          game.comboTimer = 0;
          game.consecutiveTricks = 0;
        }

        const seqBonus = chainLen >= 3 ? chainLen * 120 : 0;
        const cleanBonus = perfectLanding ? 75 * game.combo : cleanLanding ? 35 * game.combo : 0;
        const awarded = game.chainPoints * game.combo + seqBonus + cleanBonus;
        addScore(awarded);

        // Unlock combo achievements
        if (chainLen >= 5) {
          unlockAchievement("🏆 PENTA FLOW!");
        } else if (chainLen === 4) {
          unlockAchievement("⚡ QUAD MASTER!");
        } else if (chainLen === 3) {
          unlockAchievement("🔥 TRIPLE COMBO!");
        } else if (game.consecutiveTricks >= 10) {
          unlockAchievement("👑 SKATE LEGEND!");
        }

        const label = game.trickChain.join(" + ");
        showTrickBanner(
          perfectLanding
            ? `PERFECT! ${label} +${awarded} (${game.consecutiveTricks} Streak)`
            : cleanLanding
              ? `CLEAN! ${label} +${awarded} (${game.consecutiveTricks} Streak)`
              : `Sketchy! ${label} +${awarded} (Combo Reset)`,
          cleanLanding ? "success" : "info"
        );
      }
      game.trickChain = [];
      game.chainPoints = 0;
      player.ollieActive = false;
      player.activeTrick = null;
      player.isTricking = false;
      player.rotation = 0;
    }
  }
  player.wasOnGround = player.onGround;

  // Smoothly recover squash/stretch back to (1, 1)
  const scaleLerp = Math.min(1, dt * 14);
  player.scaleX += (1 - player.scaleX) * scaleLerp;
  player.scaleY += (1 - player.scaleY) * scaleLerp;

  // Air pitch tilts nose slightly up when rising and down when falling
  const targetPitch = player.onGround ? 0 : Math.max(-0.26, Math.min(0.28, player.vy / 2200)) * player.facing;
  player.airPitch += (targetPitch - player.airPitch) * Math.min(1, dt * 10);

  // Smooth alignment, lean, and wheel rotation
  const angleLerp = Math.min(1, dt * 14);
  player.surfaceAngle += (player.targetAngle - player.surfaceAngle) * angleLerp;
  const targetLean = player.onGround ? (player.vx / PHYSICS.maxSpeedX) * 0.14 : 0;
  player.leanAngle += (targetLean - player.leanAngle) * Math.min(1, dt * 12);
  player.wheelSpin += (player.vx * dt) / 6;

  // Update dust particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
  }

  // Collectibles
  for (const item of level.collectibles) {
    if (item.collected) continue;
    const dx = player.x + player.width / 2 - item.x;
    const dy = player.y + player.height / 2 - item.y;
    if (Math.hypot(dx, dy) < 40) {
      item.collected = true;
      addScore(item.points);
      showTrickBanner(`+${item.points} Star!`, "success");
    }
  }

  // Obstacles
  if (player.invulnerableTimer > 0) {
    player.invulnerableTimer -= dt;
  } else {
    for (const obs of level.obstacles) {
      // Slightly inset hitbox for fair near-misses
      const fairObs = {
        x: obs.x + 6,
        y: obs.y + 6,
        width: Math.max(8, obs.width - 12),
        height: Math.max(8, obs.height - 6),
      };
      // Prevent unwanted ground-obstacle clipping when clearly airborne above it during tricks
      const clearedAbove =
        (player.isTricking || player.ollieActive) &&
        player.y + player.height <= fairObs.y + 10;

      if (!clearedAbove && rectsOverlap(player, fairObs)) {
        const wasDoingTrick = player.isTricking || player.ollieActive || game.trickChain.length > 0;
        game.lives -= 1;
        game.stability = Math.max(0, game.stability - 22);
        game.shakeTimer = 0.25;
        game.shakeIntensity = 9;
        spawnDust(player.x + player.width / 2, player.y + player.height / 2, 12, "rgba(248, 113, 113, 0.9)");
        resetCombo(wasDoingTrick ? "Bail! Balance -22%" : "Ouch! Lost Combo");
        player.isTricking = false;
        player.ollieActive = false;
        player.activeTrick = null;
        player.rotation = 0;
        player.invulnerableTimer = 1.4;
        player.vy = -340;
        player.vx = -200 * player.facing;
        if (game.lives <= 0) {
          game.failReason = "lives";
          game.state = GAME_STATES.GAME_OVER;
          return;
        }
        break;
      }
    }
  }

  // Live balance meter calculation (strictly clamped to [-1, 1])
  // Scales with trick chain length, consecutive streak, and level difficulty
  const diffMult = level.id === 2 ? 1.35 : 1.0;
  const streakPressure = Math.min(0.32, game.consecutiveTricks * 0.04);
  const chainWobble = game.trickChain.length * 0.18 + streakPressure;
  const targetBalance = player.onGround
    ? (player.vx / PHYSICS.maxSpeedX) * 0.28 * diffMult
    : (Math.sin(game.elapsedTime * (6.5 + game.trickChain.length * 2.8) * diffMult) * (0.38 + chainWobble) +
        (player.vx / PHYSICS.maxSpeedX) * 0.3) *
      diffMult;
  game.balance += (targetBalance - game.balance) * Math.min(1, dt * 8.5);
  game.balance = Math.max(-1, Math.min(1, game.balance));

  // Slowly restore stability while cruising cleanly on the ground
  if (player.onGround && game.stability < 100 && Math.abs(game.balance) < 0.5) {
    game.stability = Math.min(100, game.stability + dt * 5);
  }

  // Lose condition if balance stability is completely depleted
  if (game.stability <= 0) {
    game.failReason = "balance";
    game.state = GAME_STATES.GAME_OVER;
    return;
  }

  // Combo & trick message timers
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 1;
  }
  if (game.trickMessageTimer > 0) {
    game.trickMessageTimer -= dt;
  }
  if (game.achievementTimer > 0) {
    game.achievementTimer -= dt;
  }
  if (game.shakeTimer > 0) {
    game.shakeTimer = Math.max(0, game.shakeTimer - dt);
  }

  // High score update
  if (game.score > game.highScore) {
    game.highScore = game.score;
  }

  // Finish line check (requires meeting all level mission objectives)
  if (player.x + player.width >= level.finishX) {
    const scoreOk = game.score >= level.targetScore;
    const tricksOk = !level.tricksRequired || game.levelTricksLanded >= level.tricksRequired;
    const comboOk = !level.minCombo || game.bestComboInLevel >= level.minCombo;

    if (scoreOk && tricksOk && comboOk) {
      if (game.currentLevelIndex < LEVELS.length - 1) {
        game.state = GAME_STATES.LEVEL_COMPLETE;
      } else {
        game.state = GAME_STATES.VICTORY;
      }
    } else if (game.trickMessageTimer <= 0) {
      if (!scoreOk) {
        showTrickBanner(`Need ${level.targetScore - game.score} more pts!`, "info");
      } else if (!tricksOk) {
        showTrickBanner(`Land ${level.tricksRequired - game.levelTricksLanded} more clean tricks!`, "info");
      } else {
        showTrickBanner(`Reach a x${level.minCombo} combo first!`, "info");
      }
    }
  }
}

function updateLevelGeometry(level) {
  const t = game.elapsedTime;
  for (const plat of level.platforms) {
    plat.dx = 0;
    if (!plat.moveAxis) continue;
    const offset = Math.sin(t * plat.moveSpeed + (plat.phase || 0)) * plat.moveAmp;
    if (plat.moveAxis === "y") {
      plat.y = plat.baseY + offset;
      plat.height = level.groundY - plat.y;
    } else if (plat.moveAxis === "x") {
      const nextX = plat.baseX + offset;
      plat.dx = nextX - plat.x;
      plat.x = nextX;
    }
  }
  for (const rail of level.rails) {
    rail.dx = 0;
    if (!rail.moveAxis) continue;
    const offset = Math.sin(t * rail.moveSpeed + (rail.phase || 0)) * rail.moveAmp;
    if (rail.moveAxis === "x") {
      const nextX = rail.baseX + offset;
      rail.dx = nextX - rail.x;
      rail.x = nextX;
    } else if (rail.moveAxis === "y") {
      rail.y = rail.baseY + offset;
    }
  }
  for (const ramp of level.ramps) {
    if (!ramp.shiftAmp) continue;
    const offset = Math.sin(t * ramp.shiftSpeed + (ramp.phase || 0)) * ramp.shiftAmp;
    ramp.y = ramp.baseY + offset;
    ramp.height = level.groundY - ramp.y;
  }
}

function startTrick(name, points, duration = 0.42) {
  player.isTricking = true;
  player.activeTrick = name;
  player.trickTimer = duration;
  player.trickDuration = duration;
  game.trickChain.push(name);
  game.chainPoints += points;
  game.comboTimer = 4.0;
  showTrickBanner(`${game.trickChain.join(" + ")} (+${points})`, "info");
}

function resetCombo(message) {
  game.combo = 1;
  game.comboTimer = 0;
  game.consecutiveTricks = 0;
  game.levelTricksLanded = 0;
  game.bestComboInLevel = 1;
  game.trickChain = [];
  game.chainPoints = 0;
  if (message) {
    showTrickBanner(message, "fail");
  }
}

function addScore(points) {
  game.score += points;
}

function showTrickBanner(text, type = "info") {
  game.lastTrickName = text;
  game.trickFeedbackType = type;
  game.trickMessageTimer = 1.5;
}

function unlockAchievement(text) {
  game.achievement = text;
  game.achievementTimer = 2.6;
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
// 7. Render Loop — Attractive Single-Screen 2D Skatepark
// ---------------------------------------------------------------------------
function render() {
  const level = getCurrentLevel();

  ctx.save();
  if (game.shakeTimer > 0) {
    const sx = (Math.random() - 0.5) * game.shakeIntensity * 2;
    const sy = (Math.random() - 0.5) * game.shakeIntensity * 2;
    ctx.translate(sx, sy);
  }

  drawSkyAndSun(level);
  drawClouds(level);
  drawCitySkyline(level);
  drawParkDecorations(level);
  drawGround(level);
  drawPlatforms(level);
  drawRamps(level);
  drawRails(level);
  drawObstacles(level);
  drawCollectibles(level);
  drawFinishFlag(level);
  drawParticles();
  drawPlayer();
  ctx.restore();
  drawHUD(level);

  // State overlays with clickable buttons
  if (game.state === GAME_STATES.MENU) {
    drawOverlay("SKATEBOARD TRIK", "Reach the target score & cross the finish flag", "#ffd166", "START LEVEL 1");
  } else if (game.state === GAME_STATES.PAUSED) {
    drawOverlay("PAUSED", "Press P to Resume  |  Press R to Restart", "#ffffff", "RESUME");
  } else if (game.state === GAME_STATES.LEVEL_COMPLETE) {
    drawOverlay(
      `LEVEL ${level.id} COMPLETE!`,
      `Score: ${game.score} / ${level.targetScore}  |  Streak Best: ${game.consecutiveTricks}`,
      "#4ade80",
      "CONTINUE"
    );
  } else if (game.state === GAME_STATES.GAME_OVER) {
    const title =
      game.failReason === "time"
        ? "TIME'S UP!"
        : game.failReason === "balance"
          ? "WIPED OUT!"
          : "GAME OVER";
    const sub =
      game.failReason === "time"
        ? `Clock expired — Score: ${game.score} / ${level.targetScore}`
        : `Final Score: ${game.score} / ${level.targetScore}`;
    drawOverlay(title, sub, "#f87171", "RETRY");
  } else if (game.state === GAME_STATES.VICTORY) {
    drawOverlay(
      "🏆 VICTORY!",
      `Score: ${game.score}  |  Best: ${game.highScore}  |  Combo: x${game.bestComboInLevel}  |  Time Left: ${Math.ceil(game.timeRemaining)}s`,
      "#ffd166",
      "PLAY AGAIN"
    );
  }
}

function drawSkyAndSun(level) {
  const { theme } = level;
  const sky = ctx.createLinearGradient(0, 0, 0, level.groundY);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(0.58, theme.skyMid);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Sun / Moon with soft glow
  const sunX = level.id === 1 ? 990 : 260;
  const sunY = level.id === 1 ? 185 : 155;
  const glow = ctx.createRadialGradient(sunX, sunY, 24, sunX, sunY, 130);
  glow.addColorStop(0, theme.sunGlow);
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(level) {
  const drift = (game.elapsedTime * 10) % (CANVAS_WIDTH + 260);
  ctx.fillStyle = level.theme.cloudColor;
  const clouds = [
    { x: 140, y: 120, s: 1.0 },
    { x: 520, y: 165, s: 0.85 },
    { x: 860, y: 110, s: 1.15 },
    { x: 1160, y: 155, s: 0.9 },
  ];

  for (const c of clouds) {
    const cx = ((c.x + drift) % (CANVAS_WIDTH + 240)) - 120;
    ctx.beginPath();
    ctx.arc(cx, c.y, 26 * c.s, 0, Math.PI * 2);
    ctx.arc(cx + 28 * c.s, c.y - 10 * c.s, 32 * c.s, 0, Math.PI * 2);
    ctx.arc(cx + 60 * c.s, c.y, 24 * c.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCitySkyline(level) {
  const { theme, groundY } = level;

  // Far silhouettes
  ctx.fillStyle = theme.cityFar;
  for (const b of FAR_BUILDINGS) {
    ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
  }

  // Near buildings with lit windows
  for (const b of NEAR_BUILDINGS) {
    const topY = groundY - b.h;
    ctx.fillStyle = theme.cityNear;
    ctx.fillRect(b.x, topY, b.w, b.h);

    // Rooftop trim
    ctx.fillStyle = theme.accent;
    ctx.fillRect(b.x, topY, b.w, 4);

    // Windows grid
    const padX = 14;
    const padY = 18;
    const gapX = (b.w - padX * 2) / b.cols;
    const gapY = (b.h - padY * 2) / b.rows;
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const lit = (r * 7 + c * 13 + b.x) % 5 !== 0;
        ctx.fillStyle = lit ? theme.windowLit : theme.windowDim;
        ctx.globalAlpha = lit ? 0.72 : 0.45;
        ctx.fillRect(b.x + padX + c * gapX, topY + padY + r * gapY, Math.max(8, gapX - 8), Math.max(10, gapY - 10));
      }
    }
    ctx.globalAlpha = 1;
  }
}

function drawParkDecorations(level) {
  const { theme, groundY } = level;

  // Back spectator fence
  ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY - 58);
  ctx.lineTo(CANVAS_WIDTH, groundY - 58);
  for (let x = 0; x < CANVAS_WIDTH; x += 32) {
    ctx.moveTo(x, groundY - 58);
    ctx.lineTo(x, groundY);
  }
  ctx.stroke();

  // Stadium floodlight poles
  const poles = [140, 640, 1120];
  for (const px of poles) {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(px - 3, groundY - 210, 6, 210);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(px - 22, groundY - 222, 44, 14);

    // Light cone
    const cone = ctx.createRadialGradient(px, groundY - 212, 4, px, groundY - 160, 110);
    cone.addColorStop(0, "rgba(255, 250, 220, 0.28)");
    cone.addColorStop(1, "rgba(255, 250, 220, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(px, groundY - 190, 110, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized park trees
  const trees = [62, 560, 1085];
  for (const tx of trees) {
    ctx.fillStyle = theme.treeTrunk;
    ctx.fillRect(tx - 6, groundY - 68, 12, 68);
    ctx.fillStyle = theme.treeLeaf;
    ctx.beginPath();
    ctx.arc(tx, groundY - 82, 28, 0, Math.PI * 2);
    ctx.arc(tx - 18, groundY - 68, 20, 0, Math.PI * 2);
    ctx.arc(tx + 18, groundY - 68, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging sports pennant banner
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, groundY - 208);
  ctx.quadraticCurveTo(390, groundY - 168, 640, groundY - 208);
  ctx.quadraticCurveTo(880, groundY - 168, 1120, groundY - 208);
  ctx.stroke();

  const colors = [theme.accent, theme.stripe, theme.accentAlt, theme.banner];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const x = 160 + t * 940;
    const segT = (x <= 640 ? (x - 140) / 500 : (x - 640) / 480);
    const y = groundY - 208 + Math.sin(segT * Math.PI) * 20;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x, y + 22);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGround(level) {
  const { theme, groundY } = level;

  // Concrete deck surface
  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, groundY, CANVAS_WIDTH, 22);

  // Lower apron
  ctx.fillStyle = theme.groundBody;
  ctx.fillRect(0, groundY + 22, CANVAS_WIDTH, CANVAS_HEIGHT - (groundY + 22));

  // Painted sports stripe along curb
  ctx.fillStyle = theme.stripe;
  ctx.fillRect(0, groundY, CANVAS_WIDTH, 6);

  // Concrete expansion joints
  ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
  ctx.lineWidth = 2;
  for (let x = 80; x < CANVAS_WIDTH; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 6);
    ctx.lineTo(x - 18, CANVAS_HEIGHT);
    ctx.stroke();
  }

  // Subtle dashed lane line on lower ground
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  for (let x = 24; x < CANVAS_WIDTH; x += 84) {
    ctx.fillRect(x, groundY + 48, 46, 6);
  }
}

function drawPlatforms(level) {
  const { theme } = level;
  for (const plat of level.platforms) {
    // Platform body
    ctx.fillStyle = plat.color;
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    // Top deck highlight
    ctx.fillStyle = "#64748b";
    ctx.fillRect(plat.x, plat.y, plat.width, 14);

    // Sports accent trim band
    ctx.fillStyle = theme.accent;
    ctx.fillRect(plat.x, plat.y + 14, plat.width, 7);

    // Side structural panel
    ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x + 10, plat.y + 30, plat.width - 20, plat.height - 40);

    // Decorative diagonal stripe
    ctx.fillStyle = theme.accentAlt;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(plat.x + 16, plat.y + plat.height - 26, plat.width - 32, 8);
    ctx.globalAlpha = 1;
  }
}

function drawRamps(level) {
  const { theme } = level;
  for (const ramp of level.ramps) {
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    if (ramp.dir === "right") {
      ctx.moveTo(ramp.x, ramp.y + ramp.height);
      ctx.lineTo(ramp.x + ramp.width, ramp.y);
      ctx.lineTo(ramp.x + ramp.width, ramp.y + ramp.height);
    } else {
      ctx.moveTo(ramp.x, ramp.y);
      ctx.lineTo(ramp.x + ramp.width, ramp.y + ramp.height);
      ctx.lineTo(ramp.x, ramp.y + ramp.height);
    }
    ctx.closePath();
    ctx.fill();

    // Ramp coping edge
    ctx.strokeStyle = theme.stripe;
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ramp.dir === "right") {
      ctx.moveTo(ramp.x, ramp.y + ramp.height);
      ctx.lineTo(ramp.x + ramp.width, ramp.y);
    } else {
      ctx.moveTo(ramp.x, ramp.y);
      ctx.lineTo(ramp.x + ramp.width, ramp.y + ramp.height);
    }
    ctx.stroke();

    // Side accent stripe
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(ramp.x + 6, ramp.y + ramp.height - 10, ramp.width - 12, 2);
  }
}

function drawRails(level) {
  const { groundY, theme } = level;
  for (const rail of level.rails) {
    // Support posts down to ground or nearest platform
    let supportBottom = groundY;
    for (const plat of level.platforms) {
      if (rail.x >= plat.x && rail.x + rail.width <= plat.x + plat.width) {
        supportBottom = plat.y;
        break;
      }
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(rail.x + 12, rail.y + rail.height, 8, supportBottom - (rail.y + rail.height));
    ctx.fillRect(rail.x + rail.width - 20, rail.y + rail.height, 8, supportBottom - (rail.y + rail.height));

    // Metallic rail bar
    const grad = ctx.createLinearGradient(0, rail.y, 0, rail.y + rail.height);
    grad.addColorStop(0, "#f8fafc");
    grad.addColorStop(0.5, "#94a3b8");
    grad.addColorStop(1, "#475569");
    ctx.fillStyle = grad;
    ctx.fillRect(rail.x, rail.y, rail.width, rail.height);

    // End caps
    ctx.fillStyle = theme.accent;
    ctx.fillRect(rail.x, rail.y, 6, rail.height);
    ctx.fillRect(rail.x + rail.width - 6, rail.y, 6, rail.height);
  }
}

function drawObstacles(level) {
  for (const obs of level.obstacles) {
    if (obs.type === "cone") {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(obs.x + obs.width / 2, obs.y);
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
      ctx.lineTo(obs.x, obs.y + obs.height);
      ctx.closePath();
      ctx.fill();
      // White reflective stripe
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(obs.x + 8, obs.y + 18, obs.width - 16, 6);
    } else {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(obs.x + 6, obs.y + 9, obs.width - 12, 8);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(obs.x + 6, obs.y + obs.height - 6, 10, 6);
      ctx.fillRect(obs.x + obs.width - 16, obs.y + obs.height - 6, 10, 6);
    }
  }
}

function drawCollectibles(level) {
  const pulse = Math.sin(game.elapsedTime * 5) * 3;
  for (const item of level.collectibles) {
    if (item.collected) continue;
    const cy = item.y + pulse;

    // Outer glow
    ctx.fillStyle = "rgba(255, 209, 102, 0.25)";
    ctx.beginPath();
    ctx.arc(item.x, cy, 22, 0, Math.PI * 2);
    ctx.fill();

    // Coin/star badge
    ctx.beginPath();
    ctx.arc(item.x, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd166";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff7ed";
    ctx.stroke();

    ctx.fillStyle = "#b45309";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", item.x, cy + 4);
    ctx.textAlign = "left";
  }
}

function drawFinishFlag(level) {
  const { finishX, groundY, theme } = level;
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(finishX, groundY - 148, 8, 148);

  ctx.fillStyle = theme.accent;
  ctx.fillRect(finishX + 8, groundY - 148, 76, 40);

  // Checkered strip
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#0f172a";
    ctx.fillRect(finishX + 8, groundY - 148 + i * 10, 10, 10);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.fillText("FINISH", finishX + 24, groundY - 123);
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer() {
  if (player.invulnerableTimer > 0 && Math.floor(player.invulnerableTimer * 12) % 2 === 0) {
    return;
  }

  const centerX = player.x + player.width / 2;
  const footY = player.y + player.height;
  const speedRatio = Math.min(1, Math.abs(player.vx) / PHYSICS.maxSpeedX);
  const bob = player.onGround ? Math.sin(game.elapsedTime * 12) * 1.5 * speedRatio : 0;

  // Ground shadow directly beneath the board
  if (player.onGround) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(centerX, footY + 2, 32, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Transform anchored at the bottom center (wheels) so board stays aligned with ground/ramps
  ctx.save();
  ctx.translate(centerX, footY);
  ctx.rotate(player.isTricking ? player.rotation : (player.onGround ? player.surfaceAngle : player.airPitch));
  ctx.scale(player.scaleX, player.scaleY);

  // Flip sprite horizontally to match movement direction
  ctx.save();
  ctx.scale(player.facing, 1);

  // --- Skateboard (aligned at y = 0 bottom of wheels) ---
  // Wheels with spinning spoke indicator
  const wheelPositions = [-18, 18];
  for (const wx of wheelPositions) {
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(wx, -6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Spinning hub line
    ctx.strokeStyle = "#ff6b35";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wx, -6);
    ctx.lineTo(wx + Math.cos(player.wheelSpin) * 4, -6 + Math.sin(player.wheelSpin) * 4);
    ctx.stroke();
  }

  // Trucks
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(-21, -13, 6, 5);
  ctx.fillRect(15, -13, 6, 5);

  // Deck with curved nose & tail
  ctx.strokeStyle = "#ff6b35";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-31, -17);
  ctx.quadraticCurveTo(-24, -12, -16, -12);
  ctx.lineTo(16, -12);
  ctx.quadraticCurveTo(24, -12, 31, -17);
  ctx.stroke();

  // Grip tape highlight on top of deck
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -16);
  ctx.lineTo(26, -16);
  ctx.stroke();

  // --- Skateboarder Sprite (feet planted on deck at y = -16) ---
  ctx.translate(0, bob);
  ctx.rotate(player.leanAngle * player.facing);

  // Legs (athletic bent stance)
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Back leg
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-14, -26);
  ctx.lineTo(-12, -16);
  ctx.stroke();
  // Front leg
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.lineTo(12, -26);
  ctx.lineTo(13, -16);
  ctx.stroke();

  // Sneakers planted on the board
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(-17, -19, 11, 5);
  ctx.fillRect(8, -19, 11, 5);
  ctx.fillStyle = "#ef476f";
  ctx.fillRect(-17, -16, 11, 2);
  ctx.fillRect(8, -16, 11, 2);

  // Torso (sports hoodie/jersey)
  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.roundRect(-11, -55, 22, 24, 6);
  ctx.fill();
  // Jersey racing stripe
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-11, -43, 22, 5);

  // Arms for balance
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, -50);
  ctx.lineTo(-22, -40);
  ctx.moveTo(8, -50);
  ctx.lineTo(22, -44);
  ctx.stroke();
  // Hands
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(-22, -40, 3.5, 0, Math.PI * 2);
  ctx.arc(22, -44, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(0, -66, 11, 0, Math.PI * 2);
  ctx.fill();

  // Helmet & visor
  ctx.fillStyle = "#ef476f";
  ctx.beginPath();
  ctx.arc(0, -68, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(2, -70, 12, 4);

  // Eye & smile
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(5, -65, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();

  // Floating mini balance meter above the skater during tricks or landings
  if (!player.onGround || Math.abs(game.balance) > 0.3 || game.stability < 95) {
    const bw = 54;
    const bh = 6;
    const bx = centerX - bw / 2;
    const by = player.y - 36;
    ctx.fillStyle = "rgba(9, 14, 28, 0.72)";
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = "rgba(74, 222, 128, 0.4)";
    ctx.fillRect(bx + bw / 2 - 7, by, 14, bh);
    const mx = bx + bw / 2 + game.balance * (bw / 2 - 3);
    const ab = Math.abs(game.balance);
    ctx.fillStyle = ab < 0.35 ? "#4ade80" : ab < 0.7 ? "#ffd166" : "#f87171";
    ctx.fillRect(mx - 2.5, by - 2, 5, bh + 4);
  }
}

function drawHUD(level) {
  // Top HUD panel
  ctx.fillStyle = "rgba(9, 14, 28, 0.72)";
  ctx.fillRect(16, 12, CANVAS_WIDTH - 32, 62);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 12, CANVAS_WIDTH - 32, 62);

  // Left: Level & Score Objective
  const scoreOk = game.score >= level.targetScore;
  const tricksOk = !level.tricksRequired || game.levelTricksLanded >= level.tricksRequired;
  const comboOk = !level.minCombo || game.bestComboInLevel >= level.minCombo;
  const goalMet = scoreOk && tricksOk && comboOk;

  ctx.textAlign = "left";
  ctx.fillStyle = goalMet ? "#4ade80" : "#94a3b8";
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.fillText(
    goalMet
      ? `LEVEL ${level.id} — ALL GOALS MET! FINISH!`
      : `LEVEL ${level.id} — GOAL: ${level.targetScore} PTS`,
    32,
    31
  );

  ctx.fillStyle = goalMet ? "#4ade80" : "#ffd166";
  ctx.font = "bold 23px Segoe UI, sans-serif";
  ctx.fillText(`SCORE: ${game.score} / ${level.targetScore}`, 32, 59);

  // Mission progress & completion status card (both levels)
  const completedCount =
    (scoreOk ? 1 : 0) +
    (level.tricksRequired > 0 ? (tricksOk ? 1 : 0) + (comboOk ? 1 : 0) : 0);
  const totalCount = level.tricksRequired > 0 ? 3 : 1;
  const missionPct = completedCount / totalCount;

  ctx.fillStyle = "rgba(9, 14, 28, 0.76)";
  ctx.fillRect(16, 82, 248, level.tricksRequired > 0 ? 78 : 48);
  ctx.strokeStyle = goalMet ? "#4ade80" : "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 82, 248, level.tricksRequired > 0 ? 78 : 48);

  // Header status + progress bar
  ctx.font = "bold 11px Segoe UI, sans-serif";
  ctx.fillStyle = goalMet ? "#4ade80" : "#ffd166";
  ctx.fillText(
    goalMet ? "MISSION: COMPLETE ✓" : `MISSION: ${completedCount}/${totalCount} DONE`,
    28,
    99
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.fillRect(28, 106, 224, 6);
  ctx.fillStyle = goalMet ? "#4ade80" : "#38bdf8";
  ctx.fillRect(28, 106, 224 * missionPct, 6);

  if (level.tricksRequired > 0) {
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillStyle = tricksOk ? "#4ade80" : "#e2e8f0";
    ctx.fillText(
      `${tricksOk ? "✓" : "○"} Clean Tricks: ${game.levelTricksLanded} / ${level.tricksRequired}`,
      28,
      130
    );
    ctx.fillStyle = comboOk ? "#4ade80" : "#e2e8f0";
    ctx.fillText(
      `${comboOk ? "✓" : "○"} Best Combo: x${game.bestComboInLevel} / x${level.minCombo}`,
      28,
      149
    );
  }

  // Center-Left: Combo multiplier + decay bar + streak
  const comboX = CANVAS_WIDTH / 2 - 150;
  ctx.textAlign = "center";
  ctx.fillStyle = game.combo > 1 ? "#38bdf8" : "#94a3b8";
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.fillText(`COMBO (${game.consecutiveTricks} STREAK)`, comboX, 30);
  ctx.font = "bold 22px Segoe UI, sans-serif";
  ctx.fillText(`x${game.combo}`, comboX, 55);

  if (game.combo > 1 && game.comboTimer > 0) {
    const pct = Math.max(0, Math.min(1, game.comboTimer / 4.0));
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(comboX - 46, 62, 92, 5);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(comboX - 46, 62, 92 * pct, 5);
  }

  // Center-Right: Balance indicator meter + Stability %
  const balX = CANVAS_WIDTH / 2 + 70;
  const balW = 160;
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.fillText(`BALANCE (${Math.round(game.stability)}%)`, balX, 31);

  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.fillRect(balX - balW / 2, 40, balW, 12);
  // Center safe zone tick
  ctx.fillStyle = "rgba(74, 222, 128, 0.45)";
  ctx.fillRect(balX - 18, 40, 36, 12);
  // Marker
  const markerX = balX + game.balance * (balW / 2 - 6);
  const absBal = Math.abs(game.balance);
  ctx.fillStyle = absBal < 0.35 ? "#4ade80" : absBal < 0.7 ? "#ffd166" : "#f87171";
  ctx.fillRect(markerX - 5, 37, 10, 18);

  // Right: Countdown Timer (with bar) & Lives
  ctx.textAlign = "right";
  const timeSec = Math.ceil(game.timeRemaining);
  const timePct = Math.max(0, Math.min(1, game.timeRemaining / level.timeLimit));
  const timerColor = timeSec <= 10 ? "#f87171" : timeSec <= 25 ? "#ffd166" : "#f8fafc";
  ctx.fillStyle = timerColor;
  ctx.font = "bold 22px Segoe UI, sans-serif";
  ctx.fillText(`TIME ${timeSec}s`, CANVAS_WIDTH - 32, 36);

  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(CANVAS_WIDTH - 142, 41, 110, 6);
  ctx.fillStyle = timerColor;
  ctx.fillRect(CANVAS_WIDTH - 142, 41, 110 * timePct, 6);

  ctx.fillStyle = "#f43f5e";
  ctx.font = "bold 15px Segoe UI, sans-serif";
  const hearts = "♥ ".repeat(Math.max(0, game.lives)).trim();
  ctx.fillText(hearts || "—", CANVAS_WIDTH - 32, 65);
  ctx.textAlign = "left";

  // Visual warning when balance becomes unstable
  const unstable = Math.abs(game.balance) > 0.72 || game.stability < 35;
  if (unstable && game.state === GAME_STATES.PLAYING) {
    const pulse = 0.22 + Math.sin(game.elapsedTime * 14) * 0.12;
    ctx.strokeStyle = `rgba(248, 113, 113, ${pulse})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, CANVAS_WIDTH - 14, CANVAS_HEIGHT - 14);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.fillText("⚠ UNSTABLE!", balX, 68);
    ctx.textAlign = "left";
  }

  // Combo achievement badge on HUD
  if (game.achievementTimer > 0 && game.achievement) {
    ctx.font = "bold 16px Segoe UI, sans-serif";
    const aw = ctx.measureText(game.achievement).width + 28;
    const ax = CANVAS_WIDTH / 2 - aw / 2;
    const ay = 142;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.beginPath();
    ctx.roundRect(ax, ay, aw, 30, 15);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd166";
    ctx.fillText(game.achievement, CANVAS_WIDTH / 2, ay + 20);
    ctx.textAlign = "left";
  }

  // Active trick / feedback pill banner
  if (game.trickMessageTimer > 0 && game.lastTrickName) {
    const colorMap = {
      success: { bg: "rgba(20, 83, 45, 0.9)", border: "#4ade80", text: "#bbf7d0" },
      fail: { bg: "rgba(127, 29, 29, 0.92)", border: "#f87171", text: "#fecaca" },
      info: { bg: "rgba(30, 58, 138, 0.88)", border: "#ffd166", text: "#fef08a" },
    };
    const palette = colorMap[game.trickFeedbackType] || colorMap.info;

    ctx.font = "bold 22px Segoe UI, sans-serif";
    const textW = ctx.measureText(game.lastTrickName).width;
    const pillW = textW + 44;
    const pillH = 42;
    const pillX = CANVAS_WIDTH / 2 - pillW / 2;
    const pillY = 92;

    ctx.fillStyle = palette.bg;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 21);
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = palette.text;
    ctx.fillText(game.lastTrickName, CANVAS_WIDTH / 2, pillY + 28);
    ctx.textAlign = "left";
  }
}

const overlayButton = {
  x: CANVAS_WIDTH / 2 - 120,
  y: CANVAS_HEIGHT / 2 + 72,
  width: 240,
  height: 54,
  visible: false,
};

function drawOverlay(title, subtitle, accentColor, buttonLabel) {
  ctx.fillStyle = "rgba(9, 14, 28, 0.76)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.textAlign = "center";
  ctx.fillStyle = accentColor;
  ctx.font = "bold 64px Segoe UI, sans-serif";
  ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 22);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "24px Segoe UI, sans-serif";
  ctx.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);

  if (buttonLabel) {
    overlayButton.visible = true;
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(overlayButton.x, overlayButton.y, overlayButton.width, overlayButton.height, 27);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px Segoe UI, sans-serif";
    ctx.fillText(buttonLabel, CANVAS_WIDTH / 2, overlayButton.y + 34);
  } else {
    overlayButton.visible = false;
  }
  ctx.textAlign = "left";
}

canvas.addEventListener("click", (e) => {
  if (!overlayButton.visible) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const inside =
    mx >= overlayButton.x &&
    mx <= overlayButton.x + overlayButton.width &&
    my >= overlayButton.y &&
    my <= overlayButton.y + overlayButton.height;

  if (!inside) return;

  if (game.state === GAME_STATES.MENU) {
    startLevel(0);
  } else if (game.state === GAME_STATES.PAUSED) {
    game.state = GAME_STATES.PLAYING;
  } else if (game.state === GAME_STATES.LEVEL_COMPLETE) {
    startLevel(game.currentLevelIndex + 1);
  } else if (game.state === GAME_STATES.GAME_OVER || game.state === GAME_STATES.VICTORY) {
    restartGame();
  }
});

// ---------------------------------------------------------------------------
// 8. Main Game Loop Initialization
// ---------------------------------------------------------------------------
function gameLoop(timestamp) {
  if (!game.lastTimestamp) game.lastTimestamp = timestamp;
  const rawDt = (timestamp - game.lastTimestamp) / 1000;
  game.deltaTime = Math.min(rawDt, 0.05);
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
