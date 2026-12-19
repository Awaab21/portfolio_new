function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export default function Seal() {
  const r = mulberry(7); let d = '';
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rad = 50 + r() * 7 - 3; d += (i ? 'L' : 'M') + (60 + Math.cos(a) * rad).toFixed(1) + ' ' + (60 + Math.sin(a) * rad).toFixed(1); }
  return (
    <svg id="seal" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="wax" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#c8312c" /><stop offset=".7" stopColor="#9d1b1b" /><stop offset="1" stopColor="#6e1010" /></radialGradient>
        <filter id="waxsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity=".3" /></filter>
      </defs>
      <path d={d + 'Z'} fill="url(#wax)" filter="url(#waxsh)" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="#7a1212" strokeWidth="2.5" opacity=".55" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="#e4655e" strokeWidth="1" opacity=".35" />
    </svg>
  );
}
