// Fixed table geometry for the 1280x720 stage. Rules code uses these points
// to place damage numbers and bursts; renderers use them to draw; input uses
// them to hit-test. One source of truth keeps all three in agreement.

export const SIDEBAR_X = 1046;
export const TABLE_W = 1028;

export const RIVAL_BAR = { x: 18, y: 10, w: 1010, h: 86 };
export const PLAYER_BAR = { x: 18, y: 428, w: 1010, h: 62 };

export const BOARD_CARD_W = 124;
export const BOARD_CARD_H = 156;
export const RIVAL_BOARD_Y = 108;
export const PLAYER_BOARD_Y = 272;

// Four slots per side, centred on the table.
export function boardSlotX(index) {
  const gap = 18;
  const total = 4 * BOARD_CARD_W + 3 * gap;
  return (TABLE_W - total) / 2 + index * (BOARD_CARD_W + gap);
}

export function boardSlotCenter(side, index) {
  const y = side === 'rival' ? RIVAL_BOARD_Y : PLAYER_BOARD_Y;
  return [boardSlotX(index) + BOARD_CARD_W / 2, y + BOARD_CARD_H / 2];
}

export const HAND_CARD_W = 148;
export const HAND_CARD_H = 188;
export const HAND_Y = 500;

// Hand cards fan slightly: outer cards tilt and sit a touch lower.
export function handCardPose(index, count) {
  const spread = Math.min(168, 840 / Math.max(1, count));
  const cx = 512 + (index - (count - 1) / 2) * spread;
  const tilt = (index - (count - 1) / 2) * 0.026;
  const lift = Math.abs(index - (count - 1) / 2) * 7;
  return { cx, cy: HAND_Y + HAND_CARD_H / 2 + lift, tilt };
}

export const END_TURN_BTN = { x: 1058, y: 636, w: 206, h: 62 };
export const RIVAL_FACE = { x: 74, y: 53, r: 40 };
export const PLAYER_FACE = { x: 74, y: 459, r: 34 };
