// Game tuning for Turkey Run: Escape the Farm.
// One place for every number that shapes how the game feels.
export const GAME = {
  width: 960,
  height: 540,
  groundY: 470,
  gravity: 0.75,
  jumpVelocity: -13.5,
  runSpeed: 4.2,
  maxSpeed: 7.5,
  minSpeed: 2.2,
  goalDistance: 1000,
  startLives: 3,
  invincibleMs: 1600,
  farmerCatchGap: 26,
};

export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 300, sky: ['#ffd9a0', '#ff9e5e'], hill: '#7fae4c', ground: '#a9713a' },
  { name: 'BARN', from: 300, to: 650, sky: ['#ffc98a', '#e07b4f'], hill: '#6d9c42', ground: '#96602f' },
  { name: 'KITCHEN', from: 650, to: 1000, sky: ['#f7b267', '#c65d3b'], hill: '#5d8a3c', ground: '#7d4f27' },
];

export const DIFFICULTY = {
  // farmer speed and hazard rate grow with distance, farmyard -> kitchen
  farmerSpeedAt: (d) => 2.35 + (d / GAME.goalDistance) * 1.55,
  knifeEveryMsAt: (d) => Math.max(2000, 3400 - (d / GAME.goalDistance) * 1400),
  ovenEveryMetresAt: (d) => Math.max(90, 190 - (d / GAME.goalDistance) * 110),
  cornEveryMetresAt: () => 55,
};

export const SCORES = {
  corn: 10,
  metre: 1,
  escapeBonus: 500,
  nearMiss: 25,
};
