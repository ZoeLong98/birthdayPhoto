import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { applyBeauty } from '../utils/beautyFilter';
import './ResultPage.css';

const stickerModules = import.meta.glob(
  '../assets/stickers/IndvidualStickers/*.webp',
  { eager: true }
);

const FLAG_STICKERS  = [46, 47, 48].map(
  (n) => stickerModules[`../assets/stickers/IndvidualStickers/IndividualBirthdaySticker-${n}.webp`]?.default
).filter(Boolean);

const OTHER_STICKERS = Object.entries(stickerModules)
  .filter(([k]) => !k.match(/-(46|47|48|49)\.webp$/))
  .map(([, v]) => v.default);

function pickRandom(arr, n) {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

function loadImages(srcs) {
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        })
    )
  ).then((imgs) => imgs.filter(Boolean));
}

async function buildCard(photoDataURL) {
  const photo = await new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = photoDataURL;
  });

  const pw  = photo.width;
  const ph  = photo.height;
  const pad = Math.round(Math.min(pw, ph) * 0.22);

  const card = document.createElement('canvas');
  card.width  = pw + pad * 2;
  card.height = ph + pad * 2;
  const ctx = card.getContext('2d');

  // White card background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, card.width, card.height);

  // Beauty filter on photo before compositing
  const tmp = document.createElement('canvas');
  tmp.width  = pw;
  tmp.height = ph;
  tmp.getContext('2d').drawImage(photo, 0, 0);
  const beautified = applyBeauty(tmp);

  // Photo in the center
  ctx.drawImage(beautified, pad, pad);

  // ── Top bunting flag (one of 46 / 47 / 48, full card width) ──────────
  const [flagImg] = await loadImages(pickRandom(FLAG_STICKERS, 1));
  if (flagImg) {
    const drawW = card.width;
    const drawH = flagImg.naturalHeight * (drawW / flagImg.naturalWidth);
    ctx.drawImage(flagImg, 0, 0, drawW, drawH);
  }

  // ── Bottom-left + right-middle: 2 random stickers (excl. 46–49) ────────
  const [sbl, srm] = await loadImages(pickRandom(OTHER_STICKERS, 2));
  const extraSz = Math.min(pw, ph) * 0.23;
  const extraItems = [
    { img: sbl, cx: pad * 0.55,          cy: pad + ph - pad * 0.1 }, // bottom-left
    { img: srm, cx: pad + pw + pad * 0.5, cy: pad + ph / 2         }, // right-middle
  ];
  extraItems.forEach(({ img, cx, cy }) => {
    if (!img) return;
    const scale = extraSz / Math.max(img.naturalWidth, img.naturalHeight);
    const drawW = img.naturalWidth  * scale;
    const drawH = img.naturalHeight * scale;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((Math.random() - 0.5) * 0.3);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  });

  // ── Bottom-right: sticker 49 ───────────────────────────────────────────
  const sticker49src = stickerModules['../assets/stickers/IndvidualStickers/IndividualBirthdaySticker-49.webp']?.default;
  if (sticker49src) {
    const [s49] = await loadImages([sticker49src]);
    if (s49) {
      // Height fills the bottom white space; right edge leaves a small gap
      const drawH = pad;
      const drawW = s49.naturalWidth * (drawH / s49.naturalHeight);
      const gap   = pad * 0.2;
      const cx    = card.width - gap - drawW / 2;
      const cy    = pad + ph + pad / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.drawImage(s49, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }
  }

  return card;
}

export default function ResultPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const canvasRef = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!state?.photo) { navigate('/camera'); return; }

    buildCard(state.photo).then((card) => {
      const out = canvasRef.current;
      out.width  = card.width;
      out.height = card.height;
      out.getContext('2d').drawImage(card, 0, 0);
      setDone(true);
    });
  }, []);

  function handleDownload() {
    const link = document.createElement('a');
    link.download = 'birthday-card.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  }

  return (
    <div className="result-container">
      {!done && (
        <div className="processing-overlay">
          <div className="processing-spinner" />
          <p>Creating your card...</p>
        </div>
      )}

      <div className="result-canvas-wrapper" style={{ opacity: done ? 1 : 0 }}>
        <canvas ref={canvasRef} className="result-canvas" />
      </div>

      {done && (
        <div className="result-actions">
          <button className="download-btn" onClick={handleDownload}>
            ⬇️ Download
          </button>
          <button className="retake-btn" onClick={() => navigate('/camera')}>
            🔄 Retake
          </button>
        </div>
      )}
    </div>
  );
}
