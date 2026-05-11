/**
 * Pass-through: copies source to target with no filter applied
 */
export function applyDisneyFilter(sourceCanvas, targetCanvas) {
  targetCanvas.width = sourceCanvas.width;
  targetCanvas.height = sourceCanvas.height;
  targetCanvas.getContext('2d').drawImage(sourceCanvas, 0, 0);
}

/**
 * Draw stickers onto the canvas (text overlays removed)
 */
export function drawOverlays(canvas, stickerImages) {
  if (!stickerImages || stickerImages.length === 0) return;

  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  stickerImages.forEach((img) => {
    const size = w * 0.15 + Math.random() * w * 0.1;
    const x = Math.random() * (w - size);
    const y = Math.random() * (h - size);
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate((Math.random() - 0.5) * 0.6);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  });
}
