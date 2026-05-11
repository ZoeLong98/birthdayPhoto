import { useMemo } from 'react';
import './HappyBirthdayText.css';

// Import all PNGs from subfolders: letters/A/A-01.png, letters/H/H-02.png, etc.
const allModules = import.meta.glob('../assets/letters/*/*.webp', { eager: true });

// Build map: { "H": ["url1", "url2", ...], "A": [...], ... }
function buildLetterPool() {
  const pool = {};
  for (const [path, mod] of Object.entries(allModules)) {
    // path looks like: ../assets/letters/H/H-01.png
    const parts = path.split('/');
    const letter = parts[parts.length - 2].toUpperCase(); // folder name = letter
    if (!pool[letter]) pool[letter] = [];
    pool[letter].push(mod.default);
  }
  return pool;
}

const LETTER_POOL = buildLetterPool();

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function LetterImage({ char, src }) {
  if (!src) {
    return <span style={{ flex: 1, textAlign: 'center', fontWeight: 900, fontSize: '10vw' }}>{char}</span>;
  }
  return <img src={src} alt={char} />;
}

export default function HappyBirthdayText() {
  // Pick random variants once on mount (useMemo with empty deps)
  const picks = useMemo(() => {
    const word = 'HAPPYBIRTHDAY';
    return word.split('').map((c) => ({
      char: c,
      src: LETTER_POOL[c] ? pickRandom(LETTER_POOL[c]) : null,
    }));
  }, []);

  const line1 = picks.slice(0, 5);  // HAPPY
  const line2 = picks.slice(5);     // BIRTHDAY

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="hb-row hb-row--happy">
        {line1.map((p, i) => <LetterImage key={i} char={p.char} src={p.src} />)}
      </div>
      <div className="hb-row hb-row--birthday">
        {line2.map((p, i) => <LetterImage key={i} char={p.char} src={p.src} />)}
      </div>
    </div>
  );
}
