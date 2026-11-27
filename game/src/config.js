// Shared tuning for TOO HOT TO TROT!
export const VIEW = { w: 1280, h: 720, groundY: 600 };
export const GRAVITY = 2400;
export const PLAYER = {
  w: 64, h: 72, walkSpeed: 330, sprintSpeed: 520, jumpVel: 980,
  coyoteTime: 0.12, jumpBuffer: 0.12, maxHearts: 3,
  staminaMax: 100, staminaDrain: 32, staminaRegen: 22,
};
// Farmer speeds ramp per stage so the chase tightens as the turkey nears the kitchen.
export const FARMER = { w: 66, h: 110, patrolSpeed: 120, chaseSpeed: 300, searchSpeed: 170, catchRadius: 54, sightRange: 520, speedRampPerStage: 18 };
export const STAGES = [
  { id: 'farm', name: 'Stage 1 · Farmyard Day', length: 5200 },
  { id: 'cornfield', name: 'Stage 2 · Cornfield Night', length: 5600 },
  { id: 'kitchen', name: 'Stage 3 · The Kitchen', length: 5200 },
];
export const SCORE = { corn: 50, nearMiss: 25, stageClear: 300, escape: 1000 };
export const COLORS = {
  outline: '#3a2410', skyDay: '#ffd98a', skyDayLow: '#ffb36b', night: '#101a3a',
  grass: '#7ec850', dirt: '#9a6a3f', corn: '#ffd23e', feather: '#8a5a33',
  overalls: '#2f6fb4', shirt: '#f2d38a', skin: '#f0b98a', oven: '#2b2b33', flame: '#ff7a1a',
};
