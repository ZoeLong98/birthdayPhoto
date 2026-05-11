import { useRef, useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './CameraPage.css';

// Import all sticker PNGs
const stickerModules = import.meta.glob(
  '../assets/stickers/IndvidualStickers/*.webp',
  { eager: true }
);
const ALL_STICKERS = Object.values(stickerModules).map((m) => m.default);

const LEFT_TOPS  = ['10vh', '38vh', '66vh'];
const RIGHT_TOPS = ['8vh',  '36vh', '68vh'];
const BASE_LEFT  = 12;
const BASE_RIGHT = 12;

function pickStickers() {
  const srcs = [...ALL_STICKERS].sort(() => Math.random() - 0.5);

  const leftTops  = [...LEFT_TOPS].sort(() => Math.random() - 0.5);
  const rightTops = [...RIGHT_TOPS].sort(() => Math.random() - 0.5);
  const leftCount = Math.random() < 0.5 ? 1 : 2;

  const leftPicks = leftTops.slice(0, leftCount).map((top, i) => ({
    src: srcs[i],
    style: { top, left: `${BASE_LEFT + (Math.random() - 0.5) * 4}vw` },
    rotate: (Math.random() - 0.5) * 30,
    size: 52 + Math.random() * 16,
  }));

  const rightPicks = rightTops.slice(0, 3 - leftCount).map((top, i) => ({
    src: srcs[leftCount + i],
    style: { top, right: `${BASE_RIGHT + (Math.random() - 0.5) * 4}vw` },
    rotate: (Math.random() - 0.5) * 30,
    size: 52 + Math.random() * 16,
  }));

  return [...leftPicks, ...rightPicks];
}

export default function CameraPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [error, setError] = useState(null);

  const stickers = useMemo(() => pickStickers(), []);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => setReady(true);
    } catch (err) {
      setError('Unable to access camera. Please allow camera permissions.');
      console.error(err);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }

  function capturePhoto() {
    if (!ready) return;
    let count = 3;
    setCountdown(count);
    const interval = setInterval(() => {
      count -= 1;
      if (count === 0) {
        clearInterval(interval);
        setCountdown(null);
        snap();
      } else {
        setCountdown(count);
      }
    }, 1000);
  }

  function snap() {
    const video = videoRef.current;
    const vw = video.videoWidth;
    const vh = video.videoHeight;

    const canvas = canvasRef.current;
    canvas.width  = vw;
    canvas.height = vh;

    const ctx = canvas.getContext('2d');
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    stopCamera();
    navigate('/result', { state: { photo: canvas.toDataURL('image/jpeg', 0.92) } });
  }

  return (
    <div className="camera-container">
      {error ? (
        <div className="camera-error">
          <p>{error}</p>
          <button onClick={() => navigate('/')}>Go back</button>
        </div>
      ) : (
        <>
          {stickers.map((s, i) => (
            <img
              key={i}
              src={s.src}
              className="camera-sticker"
              style={{
                ...s.style,
                width: `${s.size}px`,
                transform: `rotate(${s.rotate}deg)`,
              }}
            />
          ))}

          <div className="video-wrapper">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
            />
            {countdown !== null && (
              <div className="countdown-overlay">{countdown}</div>
            )}
          </div>

          <div className="camera-controls">
            <button
              className="shutter-btn"
              onClick={capturePhoto}
              disabled={!ready || countdown !== null}
            />
            <button
              className="back-btn"
              onClick={() => navigate('/')}
              disabled={countdown !== null}
            >
              Cancel
            </button>
          </div>
        </>
      )}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
