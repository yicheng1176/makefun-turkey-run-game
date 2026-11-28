// Every pixel of Turkey Run: the farmyard-to-kitchen scenery, the turkey,
// the farmer, the oven, the carving knives, the corn, the HUD, and the
// title and end screens. All art is drawn with canvas primitives.
import { GAME, STAGES } from './config.js';
import { stageForDistance } from './world.js';

const INK = '#2b1a12';
const CREAM = '#fff6e3';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, distance, scrollX) {
  const stage = stageForDistance(distance);
  const sky = ctx.createLinearGradient(0, 0, 0, GAME.groundY);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME.width, GAME.groundY);

  // low autumn sun
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(820, 84, 62, 0, Math.PI * 2);
  ctx.fill();

  // drifting clouds
  ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 - scrollX * 0.2) % (GAME.width + 240) + GAME.width + 240) % (GAME.width + 240) - 120;
    const cy = 56 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // rolling hills
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GAME.groundY);
  for (let x = 0; x <= GAME.width; x += 20) {
    ctx.lineTo(x, GAME.groundY - 46 - Math.sin((x + scrollX * 0.5) / 160) * 26);
  }
  ctx.lineTo(GAME.width, GAME.groundY);
  ctx.closePath();
  ctx.fill();

  // stage scenery: farmhouse, then barn, then the kitchen house
  drawStageBuilding(ctx, stage, scrollX);

  // ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GAME.groundY, GAME.width, GAME.height - GAME.groundY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 83 - scrollX) % (GAME.width + 80) + GAME.width + 80) % (GAME.width + 80) - 40;
    ctx.fillRect(gx, GAME.groundY + 34, 46, 5);
  }
  // tufts of grass
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const gx = ((i * 127 - scrollX * 1.4) % (GAME.width + 60) + GAME.width + 60) % (GAME.width + 60) - 30;
    ctx.beginPath();
    ctx.moveTo(gx, GAME.groundY + 8);
    ctx.lineTo(gx - 5, GAME.groundY - 6);
    ctx.moveTo(gx + 6, GAME.groundY + 8);
    ctx.lineTo(gx + 11, GAME.groundY - 5);
    ctx.stroke();
  }
}

function drawStageBuilding(ctx, stage, scrollX) {
  const bx = GAME.width - ((scrollX * 0.35) % (GAME.width + 500));
  if (stage.name === 'FARMYARD') {
    // little farmhouse with a pumpkin patch
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(bx, GAME.groundY - 120, 150, 120);
    ctx.fillStyle = '#a34a2a';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GAME.groundY - 118);
    ctx.lineTo(bx + 75, GAME.groundY - 168);
    ctx.lineTo(bx + 162, GAME.groundY - 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(bx + 60, GAME.groundY - 62, 32, 62);
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.arc(bx + 24, GAME.groundY - 8, 12, 0, Math.PI * 2);
    ctx.arc(bx + 48, GAME.groundY - 8, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage.name === 'BARN') {
    // red barn
    ctx.fillStyle = '#b03a2a';
    ctx.fillRect(bx, GAME.groundY - 140, 170, 140);
    ctx.fillStyle = '#7e2a1e';
    ctx.beginPath();
    ctx.moveTo(bx - 8, GAME.groundY - 138);
    ctx.lineTo(bx + 85, GAME.groundY - 186);
    ctx.lineTo(bx + 178, GAME.groundY - 138);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f3e2c7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 85, GAME.groundY - 140);
    ctx.lineTo(bx + 85, GAME.groundY);
    ctx.moveTo(bx, GAME.groundY - 70);
    ctx.lineTo(bx + 170, GAME.groundY - 70);
    ctx.stroke();
  } else {
    // the kitchen house, chimney smoking, oven glow in the window
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(bx, GAME.groundY - 130, 160, 130);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(bx - 10, GAME.groundY - 128);
    ctx.lineTo(bx + 80, GAME.groundY - 172);
    ctx.lineTo(bx + 170, GAME.groundY - 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e6e6e';
    ctx.fillRect(bx + 118, GAME.groundY - 196, 24, 46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(bx + 130, GAME.groundY - 214, 10, 0, Math.PI * 2);
    ctx.arc(bx + 140, GAME.groundY - 230, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.fillRect(bx + 26, GAME.groundY - 84, 44, 34);
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(bx + 104, GAME.groundY - 56, 30, 56);
  }
}

export function drawTurkey(ctx, turkey) {
  const { x, y, w, h, flap, ducking } = turkey;
  const bob = Math.sin(flap) * 2;
  ctx.save();
  if (turkey.isInvincible && Math.floor(performance.now() / 120) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.translate(x + w / 2, y + h / 2 + bob);
  if (ducking) ctx.scale(1.15, 0.72);

  // fanned tail feathers
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(-26, -14, 9, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a3a';
    ctx.beginPath();
    ctx.ellipse(-26, -26, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.restore();
  }
  // body
  ctx.fillStyle = '#6e4a22';
  ctx.beginPath();
  ctx.ellipse(0, 4, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#54371a';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 15, 10, -0.3 + Math.sin(flap) * 0.12, 0, Math.PI * 2);
  ctx.fill();
  // neck and head
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(14, -22, 10, 22);
  ctx.fillStyle = '#a9713a';
  ctx.beginPath();
  ctx.arc(20, -26, 11, 0, Math.PI * 2);
  ctx.fill();
  // beak
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(28, -28);
  ctx.lineTo(40, -24);
  ctx.lineTo(28, -20);
  ctx.closePath();
  ctx.fill();
  // wattle
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(26, -16, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(23, -29, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(24, -29, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 3;
  const step = Math.sin(flap) * 6;
  ctx.beginPath();
  ctx.moveTo(-6, 24);
  ctx.lineTo(-6 + step, 30);
  ctx.moveTo(8, 24);
  ctx.lineTo(8 - step, 30);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, farmer) {
  const { x, y, w, h, stride, angry } = farmer;
  const legSwing = Math.sin(stride) * 10;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  // legs (overalls)
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-6 + legSwing, 40);
  ctx.moveTo(6, 12);
  ctx.lineTo(6 - legSwing, 40);
  ctx.stroke();
  // body
  ctx.fillStyle = '#3f6db3';
  roundRect(ctx, -20, -18, 40, 36, 8);
  ctx.fill();
  // shirt
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-20, -18, 40, 12);
  // arms reaching forward
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(30, 2 - legSwing * 0.4);
  ctx.moveTo(14, -2);
  ctx.lineTo(30, 10 - legSwing * 0.4);
  ctx.stroke();
  // head
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -30, 14, 0, Math.PI * 2);
  ctx.fill();
  // angry brows
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -36);
  ctx.lineTo(-2, -33);
  ctx.moveTo(9, -36);
  ctx.lineTo(2, -33);
  ctx.stroke();
  // eyes
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-5, -31, 2, 0, Math.PI * 2);
  ctx.arc(5, -31, 2, 0, Math.PI * 2);
  ctx.fill();
  // moustache
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-8, -24, 16, 4);
  // straw hat
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(0, -40, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -54, 22, 15);
  if (angry) {
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -62);
  }
  ctx.restore();
}

export function drawOven(ctx, obstacle, timeMs) {
  const { x, y, w, h } = obstacle;
  ctx.save();
  ctx.translate(x, y);
  // body
  ctx.fillStyle = '#5d6670';
  roundRect(ctx, 0, 0, w, h, 6);
  ctx.fill();
  ctx.fillStyle = '#3c434a';
  ctx.fillRect(0, 0, w, 10);
  // glowing door
  const flicker = 0.75 + Math.sin(timeMs / 130) * 0.25;
  ctx.fillStyle = `rgba(255, 138, 42, ${flicker})`;
  roundRect(ctx, 10, 22, w - 20, 34, 4);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, 39);
  ctx.lineTo(w - 10, 39);
  ctx.stroke();
  // flame licking out of the door
  ctx.fillStyle = '#ffb03a';
  ctx.beginPath();
  ctx.moveTo(18, 22);
  ctx.quadraticCurveTo(24, 4 + Math.sin(timeMs / 90) * 4, 32, 22);
  ctx.quadraticCurveTo(40, 6, 48, 22);
  ctx.closePath();
  ctx.fill();
  // dials
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(16, 66, 4, 0, Math.PI * 2);
  ctx.arc(w - 16, 66, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.spin);
  // blade
  ctx.fillStyle = '#d7dee6';
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(14, -7);
  ctx.lineTo(24, 0);
  ctx.lineTo(14, 7);
  ctx.lineTo(-22, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();
  // handle
  ctx.fillStyle = '#4a2f1d';
  roundRect(ctx, -30, -6, 12, 12, 3);
  ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, corn) {
  ctx.save();
  ctx.translate(corn.x, corn.y);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d99a1f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-4, 8);
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.moveTo(4, -8);
  ctx.lineTo(4, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawObstacle(ctx, obstacle, timeMs) {
  if (obstacle.kind === 'oven') {
    drawOven(ctx, obstacle, timeMs);
    return;
  }
  if (obstacle.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(obstacle.x, obstacle.y, 6, obstacle.h);
    ctx.fillRect(obstacle.x + obstacle.w - 6, obstacle.y, 6, obstacle.h);
    ctx.fillRect(obstacle.x, obstacle.y + 8, obstacle.w, 7);
    ctx.fillRect(obstacle.x, obstacle.y + 28, obstacle.w, 7);
    return;
  }
  // hay bale
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, obstacle.h / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a97a24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, obstacle.h / 2 - 6, 0, Math.PI * 2);
  ctx.arc(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2, obstacle.h / 2 - 13, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawHud(ctx, state) {
  const { score, distance, lives, best } = state;
  ctx.save();
  // top bar
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  roundRect(ctx, 10, 10, GAME.width - 20, 56, 10);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 26, 38);
  // lives as hearts
  for (let i = 0; i < 3; i++) {
    const hx = 250 + i * 30;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, 34, 9, 0, Math.PI * 2);
    ctx.arc(hx + 12, 34, 9, 0, Math.PI * 2);
    ctx.moveTo(hx - 1, 40);
    ctx.lineTo(hx + 6, 50);
    ctx.lineTo(hx + 13, 40);
    ctx.closePath();
    ctx.fill();
  }
  // distance progress
  const barX = 360;
  const barW = 330;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 26, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  const frac = Math.min(1, distance / GAME.goalDistance);
  roundRect(ctx, barX, 26, Math.max(16, barW * frac), 16, 8);
  ctx.fill();
  // farm -> forest markers
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('FARM', barX, 56);
  ctx.textAlign = 'center';
  ctx.fillText('FOREST', barX + barW, 56);
  ctx.textAlign = 'left';
  // stage + distance
  const stage = stageForDistance(distance);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`${stage.name}  ${Math.floor(distance)}m`, 712, 38);
  if (best > 0) {
    ctx.fillStyle = 'rgba(255, 246, 227, 0.75)';
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillText(`BEST ${best}`, 712, 56);
  }
  ctx.restore();
}

export function drawTitleScreen(ctx, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 62px "Arial Black", sans-serif';
  ctx.fillText('TURKEY RUN', GAME.width / 2, 128);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('Escape the Farm — Thanksgiving is coming!', GAME.width / 2, 172);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('The farmer is right behind you. Dodge the oven and the carving knives,', GAME.width / 2, 216);
  ctx.fillText('grab the corn, and run 1000m to the Freedom Forest.', GAME.width / 2, 242);
  // start button
  ctx.fillStyle = '#e63946';
  roundRect(ctx, GAME.width / 2 - 150, 286, 300, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.fillText('▶  START THE RUN', GAME.width / 2, 325);
  ctx.fillStyle = CREAM;
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('Move: Arrow keys / WASD    Jump: Space / ↑ (twice = double jump)    Duck: ↓    Mute: M', GAME.width / 2, 392);
  ctx.fillText('Click Start or press Enter. Reach the forest to escape!', GAME.width / 2, 418);
  if (best > 0) {
    ctx.fillStyle = '#f7c948';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, GAME.width / 2, 462);
  }
  ctx.restore();
}

export function drawEndScreen(ctx, kind, score, distance, best) {
  const escaped = kind === 'escaped';
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(20, 60, 25, 0.72)' : 'rgba(60, 16, 10, 0.72)';
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8dff9a' : '#ff9a8a';
  ctx.font = 'bold 56px "Arial Black", sans-serif';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', GAME.width / 2, 138);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(
    escaped
      ? 'You outran the farmer and reached the Freedom Forest.'
      : 'The farmer caught you just short of the forest…',
    GAME.width / 2, 186,
  );
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(`Score: ${score}    Distance: ${Math.floor(distance)}m of 1000m`, GAME.width / 2, 232);
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`Best score: ${Math.max(best, score)}`, GAME.width / 2, 266);
  ctx.fillStyle = '#e63946';
  roundRect(ctx, GAME.width / 2 - 150, 306, 300, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('↻  RUN AGAIN', GAME.width / 2, 344);
  ctx.fillStyle = CREAM;
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('Click Run Again or press R to restart', GAME.width / 2, 402);
  ctx.restore();
}

export function drawFarmerWarning(ctx, gap) {
  if (gap > 70) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = Math.floor(performance.now() / 250) % 2 === 0 ? '#ff3b30' : '#ffd60a';
  ctx.font = 'bold 26px "Arial Black", sans-serif';
  ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', GAME.width / 2, 104);
  ctx.restore();
}

export { STAGES };
