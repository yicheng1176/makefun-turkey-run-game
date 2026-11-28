// The actors: the turkey the player steers, the farmer who chases it,
// and the flying carving knives. Physics, the farmer's hunt, and every
// collision the game cares about live here.
import { DIFFICULTY, GAME, SCORES } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 190;
    this.y = GAME.groundY - 52;
    this.vy = 0;
    this.w = 58;
    this.h = 52;
    this.onGround = true;
    this.ducking = false;
    this.speed = GAME.runSpeed;
    this.invincibleUntil = 0;
    this.flap = 0;
    this.airJumps = 0;
  }

  // Forgiving hitbox: inset from the drawn sprite, so a 4px graze on a
  // corner does not count as a hit. The turkey's drawn body is smaller
  // than its sprite box, and the game should feel fair.
  get bounds() {
    const top = this.ducking ? this.y + 24 : this.y + 6;
    const height = this.ducking ? this.h - 30 : this.h - 12;
    return { x: this.x + 8, y: top, w: this.w - 16, h: height };
  }

  get isInvincible() {
    return performance.now() < this.invincibleUntil;
  }

  update(input, dtMs, jumpEdge) {
    const held = input.held;
    if (held.right) this.speed = Math.min(GAME.maxSpeed, this.speed + 0.12);
    else if (held.left) this.speed = Math.max(GAME.minSpeed, this.speed - 0.14);
    else this.speed += (GAME.runSpeed - this.speed) * 0.04;

    // Jump on the key edge only: a ground jump, plus one air jump to rescue
    // a mistimed leap or clear a second hazard right behind the first.
    if (jumpEdge) {
      if (this.onGround) {
        this.vy = GAME.jumpVelocity;
        this.onGround = false;
        this.airJumps = 0;
      } else if (this.airJumps < 1) {
        this.vy = -11;
        this.airJumps += 1;
      }
    }
    this.ducking = held.down && this.onGround;

    this.vy += GAME.gravity * (dtMs / 16.7);
    this.y += this.vy * (dtMs / 16.7);
    if (this.y >= GAME.groundY - this.h) {
      this.y = GAME.groundY - this.h;
      this.vy = 0;
      this.onGround = true;
      this.airJumps = 0;
    }
    this.flap += (dtMs / 16.7) * (this.onGround ? 0.35 : 0.15);
  }
}

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 30;
    this.y = GAME.groundY - 86;
    this.w = 52;
    this.h = 86;
    this.stride = 0;
    this.angry = false;
  }

  // The farmer gains on the turkey whenever the turkey is slow or hurt;
  // the gap is the game's real danger meter. He falls behind when the
  // turkey runs at full speed, and closes in when it dawdles or stumbles.
  update(dtMs, distance, turkeySpeed, turkeyHurt) {
    const farmerSpeed = DIFFICULTY.farmerSpeedAt(distance) + (turkeyHurt ? 0.7 : 0);
    this.x += (farmerSpeed - turkeySpeed) * 0.75 * (dtMs / 16.7);
    this.x = Math.max(8, Math.min(190, this.x));
    this.stride += (dtMs / 16.7) * 0.3;
    this.angry = this.x > 110;
  }

  get gapToTurkey() {
    return 190 - this.x;
  }
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function checkCollisions(turkey, world) {
  const hits = { corn: [], obstacle: null, knife: null };
  const tb = turkey.bounds;
  for (const corn of world.corns) {
    if (!corn.taken && rectsOverlap(tb, { x: corn.x - 12, y: corn.y - 12, w: 24, h: 24 })) {
      corn.taken = true;
      hits.corn.push(corn);
    }
  }
  for (const obstacle of world.obstacles) {
    const box = { x: obstacle.x + 4, y: obstacle.y + 4, w: obstacle.w - 8, h: obstacle.h - 4 };
    if (rectsOverlap(tb, box)) {
      hits.obstacle = obstacle;
      break;
    }
  }
  for (const knife of world.knives) {
    if (rectsOverlap(tb, { x: knife.x - 16, y: knife.y - 8, w: 32, h: 16 })) {
      hits.knife = knife;
      break;
    }
  }
  return hits;
}

export function scoreFor(distanceMetres, cornCount) {
  return Math.floor(distanceMetres) * SCORES.metre + cornCount * SCORES.corn;
}
