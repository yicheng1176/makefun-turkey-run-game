// Turkey Run: Escape the Farm — game loop and state machine.
// States: title -> playing -> caught | escaped, with restart.
// ?shot=title|play|caught|escaped renders one frozen state for screenshots.
import { GAME, SCORES } from './config.js';
import { mulberry32 } from './random.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { World } from './world.js';
import { Turkey, Farmer, checkCollisions, scoreFor } from './entities.js';
import {
  drawBackground,
  drawTurkey,
  drawFarmer,
  drawObstacle,
  drawCorn,
  drawKnife,
  drawHud,
  drawTitleScreen,
  drawEndScreen,
  drawFarmerWarning,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') || 7);

const input = new Input(canvas);
const sound = new SoundFX();
const rng = mulberry32(seed);
const world = new World(rng);
const turkey = new Turkey();
const farmer = new Farmer();

let state = 'title';
let cornCount = 0;
let bonus = 0;
let lives = GAME.startLives;
let best = 0;
let hurtUntil = 0;
let scrollX = 0;
let lastTime = performance.now();
let alarmPlayedAt = 0;
const hitLog = [];

const START_BUTTON = { x: GAME.width / 2 - 150, y: 286, w: 300, h: 62 };
const AGAIN_BUTTON = { x: GAME.width / 2 - 150, y: 306, w: 300, h: 62 };

function currentScore() {
  return scoreFor(world.distance, cornCount) + bonus;
}

function startGame() {
  world.reset();
  turkey.reset();
  farmer.reset();
  cornCount = 0;
  bonus = 0;
  lives = GAME.startLives;
  hurtUntil = 0;
  scrollX = 0;
  state = 'playing';
  sound.ensureContext();
  sound.playClickSound();
  input.clearKeys();
}

function endGame(kind) {
  state = kind;
  const finalScore = currentScore() + (kind === 'escaped' ? SCORES.escapeBonus : 0);
  best = Math.max(best, finalScore);
  if (kind === 'escaped') sound.playEscapeFanfare();
  else sound.playCaughtSound();
}

function handleHit(kind) {
  if (turkey.isInvincible) return;
  lives -= 1;
  hitLog.push({ kind, distance: Math.floor(world.distance), lives, turkeyY: Math.floor(turkey.y) });
  turkey.speed = 2.7;
  turkey.invincibleUntil = performance.now() + GAME.invincibleMs;
  hurtUntil = performance.now() + 900;
  sound.playHitSound();
  if (lives <= 0) endGame('caught');
}

function updatePlaying(dtMs) {
  const jumpEdge =
    input.justPressedKey(' ') || input.justPressedKey('arrowup') || input.justPressedKey('w');
  turkey.update(input, dtMs, jumpEdge);
  world.update(dtMs, turkey.speed);
  scrollX += (turkey.speed * dtMs) / 16.7;
  const hurt = performance.now() < hurtUntil;
  farmer.update(dtMs, world.distance, turkey.speed, hurt);

  const hits = checkCollisions(turkey, world);
  for (const corn of hits.corn) {
    cornCount += 1;
    sound.playPickupSound();
  }
  if (hits.obstacle || hits.knife) {
    handleHit(hits.obstacle ? hits.obstacle.kind : 'knife');
  }

  // close dodge: clearing an obstacle while airborne earns a bonus
  for (const obstacle of world.obstacles) {
    if (!obstacle.passed && obstacle.x + obstacle.w < turkey.x) {
      obstacle.passed = true;
      if (!turkey.onGround) {
        bonus += SCORES.nearMiss;
        sound.playPickupSound();
      }
    }
  }

  if (farmer.gapToTurkey <= GAME.farmerCatchGap) {
    endGame('caught');
    return;
  }
  if (world.distance >= GAME.goalDistance) {
    endGame('escaped');
    return;
  }
  if (farmer.gapToTurkey < 70 && performance.now() - alarmPlayedAt > 2500) {
    alarmPlayedAt = performance.now();
    sound.playAlarmSound();
  }
}

function render(timeMs) {
  ctx.clearRect(0, 0, GAME.width, GAME.height);
  drawBackground(ctx, world.distance, scrollX);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, timeMs);
  for (const corn of world.corns) drawCorn(ctx, corn);
  for (const knife of world.knives) drawKnife(ctx, knife);
  drawFarmer(ctx, farmer);
  drawTurkey(ctx, turkey);
  if (state === 'playing') {
    drawHud(ctx, { score: currentScore(), distance: world.distance, lives, best });
    drawFarmerWarning(ctx, farmer.gapToTurkey);
  } else if (state === 'title') {
    drawTitleScreen(ctx, best);
  } else {
    drawEndScreen(ctx, state, currentScore() + (state === 'escaped' ? SCORES.escapeBonus : 0), world.distance, best);
  }
}

function handleButtons() {
  for (const click of input.consumeClicks()) {
    sound.ensureContext();
    if (state === 'title' && pointInRect(click, START_BUTTON)) startGame();
    else if ((state === 'caught' || state === 'escaped') && pointInRect(click, AGAIN_BUTTON)) startGame();
  }
}

function pointInRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function frame(now) {
  const dtMs = Math.min(50, now - lastTime);
  lastTime = now;
  handleButtons();
  if (input.justPressedKey('m')) sound.muted = !sound.muted;
  if (state === 'title' && (input.justPressedKey('enter') || input.justPressedKey(' '))) startGame();
  if ((state === 'caught' || state === 'escaped') && input.justPressedKey('r')) startGame();
  if (state === 'playing') updatePlaying(dtMs);
  render(now);
  input.endFrame();
  requestAnimationFrame(frame);
}

// Frozen, deterministic states for screenshots: the world is simulated
// forward with the seeded RNG, then one frame is rendered and the loop
// never starts, so every capture of the same state is identical.
function renderShotState(kind) {
  if (kind === 'play') {
    state = 'playing';
    world.reset();
    // simulate a mid-run: 1020 fixed ticks of running, with a jump in the middle
    const fakeInput = { held: { left: false, right: true, up: false, down: false, jump: false } };
    for (let tick = 0; tick < 1020; tick++) {
      if (tick === 420 || tick === 760) {
        turkey.vy = -13.5;
        turkey.onGround = false;
      }
      turkey.update(fakeInput, 16.7, false);
      world.update(16.7, turkey.speed);
      scrollX += (turkey.speed * 16.7) / 16.7;
      farmer.update(16.7, world.distance, turkey.speed, false);
    }
    cornCount = 14;
    bonus = 50;
    lives = 3;
    // guarantee the key actors are in frame for the screenshot
    if (!world.obstacles.some((o) => o.x > 300 && o.x < 900)) world.spawnFence(620);
    if (!world.obstacles.some((o) => o.kind === 'oven' && o.x > 300 && o.x < 950)) world.spawnOven(790);
    if (!world.knives.some((k) => k.x > 300 && k.x < 900)) world.spawnCarvingKnife(700, 200);
    if (!world.corns.some((c) => c.x > 300 && c.x < 900)) {
      world.spawnCorn(480, GAME.groundY - 46);
      world.spawnCorn(514, GAME.groundY - 46);
      world.spawnCorn(548, GAME.groundY - 46);
    }
    farmer.x = 62;
    render(performance.now());
    return;
  }
  if (kind === 'caught') {
    state = 'caught';
    world.distance = 612;
    lives = 0;
    cornCount = 9;
    bonus = 25;
    farmer.x = 168;
    render(performance.now());
    return;
  }
  if (kind === 'escaped') {
    state = 'escaped';
    world.distance = 1000;
    lives = 2;
    cornCount = 31;
    bonus = 150;
    farmer.x = 24;
    render(performance.now());
    return;
  }
  // title (default)
  state = 'title';
  farmer.x = 70;
  render(performance.now());
}

// A small hook so the play-test can read the live state; it changes nothing.
window.__turkeyGame = {
  get state() { return state; },
  get score() { return currentScore(); },
  get distance() { return world.distance; },
  get lives() { return lives; },
  get turkeyX() { return turkey.x; },
  get turkeyY() { return turkey.y; },
  get farmerGap() { return farmer.gapToTurkey; },
  get hitLog() { return hitLog; },
  get hazards() {
    return {
      obstacles: world.obstacles.map((o) => ({ kind: o.kind, x: o.x, y: o.y, w: o.w, h: o.h })),
      knives: world.knives.map((k) => ({ x: k.x, y: k.y })),
    };
  },
  start: startGame,
};

if (shotMode) {
  renderShotState(shotMode);
} else {
  requestAnimationFrame(frame);
}
