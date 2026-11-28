// The scrolling world: fences, hay bales, hot ovens, corn kernels and the
// carving knives the farmer throws. Spawns are driven by distance, and the
// difficulty ramps from the farmyard to the kitchen.
import { DIFFICULTY, GAME, STAGES } from './config.js';
import { rangeRandom } from './random.js';

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export class World {
  constructor(rng) {
    this.rng = rng;
    this.distance = 0;
    this.obstacles = []; // { kind: 'fence' | 'hay' | 'oven', x, y, w, h, passed }
    this.corns = []; // { x, y, taken }
    this.knives = []; // { x, y, vx, vy, spin }
    this.nextKnifeAt = 2400;
    this.nextOvenAt = 140;
    this.nextCornAt = 30;
    this.nextFenceAt = 90;
    this.elapsedMs = 0;
  }

  reset() {
    this.distance = 0;
    this.obstacles = [];
    this.corns = [];
    this.knives = [];
    this.nextKnifeAt = 2400;
    this.nextOvenAt = 140;
    this.nextCornAt = 30;
    this.nextFenceAt = 90;
    this.elapsedMs = 0;
  }

  spawnFence(x) {
    this.obstacles.push({ kind: 'fence', x, y: GAME.groundY - 52, w: 34, h: 52, passed: false });
  }

  spawnHayBale(x) {
    this.obstacles.push({ kind: 'hay', x, y: GAME.groundY - 44, w: 52, h: 44, passed: false });
  }

  spawnOven(x) {
    this.obstacles.push({ kind: 'oven', x, y: GAME.groundY - 78, w: 72, h: 78, passed: false });
  }

  spawnCorn(x, y) {
    this.corns.push({ x, y, taken: false });
  }

  spawnCarvingKnife(x, y) {
    // Three bands, each with its own dodge, and none of them drifts: a knife
    // stays in its band, so the player can read it and answer it.
    // High knives pass over a grounded turkey (and over a jumping one too),
    // mid knives are ducked under, low knives are jumped over.
    const roll = this.rng();
    let band;
    if (roll < 0.5) band = { yMin: 150, yMax: 210 };
    else if (roll < 0.8) band = { yMin: 412, yMax: 426 };
    else band = { yMin: 440, yMax: 455 };
    this.knives.push({
      x,
      y: rangeRandom(this.rng, band.yMin, band.yMax),
      vx: -(3.4 + this.rng() * 1.6),
      vy: 0,
      spin: this.rng() * Math.PI * 2,
    });
  }

  update(dtMs, speed) {
    this.elapsedMs += dtMs;
    const metres = (speed * dtMs) / 16.7 / 10;
    this.distance += metres;

    if (this.distance >= this.nextFenceAt) {
      const roll = this.rng();
      const x = GAME.width + 60;
      if (roll < 0.45) this.spawnFence(x);
      else this.spawnHayBale(x);
      this.nextFenceAt = this.distance + rangeRandom(this.rng, 130, 230);
    }
    if (this.distance >= this.nextOvenAt) {
      this.spawnOven(GAME.width + 80);
      this.nextOvenAt = this.distance + DIFFICULTY.ovenEveryMetresAt(this.distance);
    }
    if (this.distance >= this.nextCornAt) {
      const baseX = GAME.width + 40;
      const high = this.rng() < 0.4;
      for (let i = 0; i < 3; i++) {
        this.spawnCorn(baseX + i * 34, high ? GAME.groundY - 130 : GAME.groundY - 46);
      }
      this.nextCornAt = this.distance + DIFFICULTY.cornEveryMetresAt();
    }
    if (this.elapsedMs >= this.nextKnifeAt) {
      this.spawnCarvingKnife(GAME.width + 40, 0);
      this.nextKnifeAt = this.elapsedMs + DIFFICULTY.knifeEveryMsAt(this.distance);
    }

    const shift = (speed * dtMs) / 16.7;
    for (const item of [...this.obstacles, ...this.corns]) item.x -= shift;
    for (const knife of this.knives) {
      knife.x += knife.vx * (dtMs / 16.7);
      knife.y += knife.vy * (dtMs / 16.7);
      knife.spin += 0.18 * (dtMs / 16.7);
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.corns = this.corns.filter((c) => c.x > -40 && !c.taken);
    this.knives = this.knives.filter((k) => k.x > -60 && k.y < GAME.height + 40);
  }
}
