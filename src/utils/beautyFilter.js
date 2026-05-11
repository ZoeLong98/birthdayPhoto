/**
 * Subtle skin-smoothing / beauty filter.
 * Technique: blend a soft-blurred copy over the original (frequency separation),
 * then apply a mild brightness & warmth lift.
 */
export function applyBeauty(sourceCanvas) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  // Soft blur radius scales with image size
  const blurPx = Math.max(3, Math.round(w / 180));

  // 1. Blurred layer
  const blurred = document.createElement('canvas');
  blurred.width  = w;
  blurred.height = h;
  const bCtx = blurred.getContext('2d');
  bCtx.filter = `blur(${blurPx}px)`;
  bCtx.drawImage(sourceCanvas, 0, 0);
  bCtx.filter = 'none';

  // 2. Output: original + blurred overlay at 35% → skin softening
  const out  = document.createElement('canvas');
  out.width  = w;
  out.height = h;
  const ctx  = out.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.globalAlpha = 0.35;
  ctx.drawImage(blurred, 0, 0);
  ctx.globalAlpha = 1.0;

  // 3. Mild brightness lift + slight warmth for a healthy skin tone
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i]     = Math.min(255, d[i]     * 1.04 + 6); // R — warm lift
    d[i + 1] = Math.min(255, d[i + 1] * 1.02 + 3); // G
    d[i + 2] = Math.min(255, d[i + 2] * 0.99 + 1); // B — slightly cool down
  }
  ctx.putImageData(imageData, 0, 0);

  return out;
}
