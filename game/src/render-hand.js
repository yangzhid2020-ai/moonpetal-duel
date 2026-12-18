// The player's fanned hand along the bottom of the table. Cards lift and
// straighten on hover, glow when playable, dim when unaffordable, and show
// the combo-discounted cost so the chain decision is visible before clicking.

import { G } from './state.js';
import { CARD_BY_ID } from './cards.js';
import { drawCardFace } from './card-art.js';
import { canAfford, effectiveCost } from './battle.js';
import { HAND_CARD_W, HAND_CARD_H, handCardPose } from './layout.js';

export function drawHand(ctx) {
  const hand = G.player.hand;
  G.ui.handRects = [];
  hand.forEach((cardId, index) => {
    const card = CARD_BY_ID[cardId];
    const pose = handCardPose(index, hand.length);
    const selected = G.selection?.kind === 'hand' && G.selection.index === index;
    const hovered = G.hoverHand === index && G.phase === 'player';
    const lift = selected ? 34 : hovered ? 22 : 0;
    const scale = selected || hovered ? 1.07 : 1;
    const w = HAND_CARD_W * scale;
    const h = HAND_CARD_H * scale;
    const cx = pose.cx;
    const cy = pose.cy - lift;
    const affordable = canAfford('player', card) && G.phase === 'player';
    const cost = effectiveCost(card);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(selected || hovered ? 0 : pose.tilt);
    // Drop shadow so the fan separates from the felt.
    ctx.shadowColor = 'rgba(5,6,20,0.55)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    drawCardFace(ctx, card, -w / 2, -h / 2, w, h, {
      dim: !affordable && G.phase === 'player',
      glow: selected || (affordable && hovered),
      glowColor: selected ? '#ffd23d' : 'rgba(123,228,149,0.9)',
      costOverride: cost !== card.cost ? cost : undefined,
    });
    ctx.restore();

    // Keyboard hint number under each card.
    ctx.fillStyle = 'rgba(255,233,199,0.85)';
    ctx.font = '800 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), cx, 712);

    G.ui.handRects.push({
      x: cx - HAND_CARD_W / 2, y: cy - HAND_CARD_H / 2,
      w: HAND_CARD_W, h: HAND_CARD_H, index, cx, cy,
    });
  });
  if (hand.length === 0) {
    ctx.fillStyle = 'rgba(255,233,199,0.7)';
    ctx.font = '700 17px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Your hand is empty — end the turn to draw.', 514, 600);
  }
}
