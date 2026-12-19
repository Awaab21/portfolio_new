export default function Bottle() {
  return (
    <button id="bottle" className="fade" type="button" aria-label="Dip the pen in the ink bottle to change the ink colour">
      <svg viewBox="0 0 120 140" aria-hidden="true">
        <defs>
          <linearGradient id="glass" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".25" stopColor="#cfe0e8" stopOpacity=".35" />
            <stop offset=".8" stopColor="#b7cdd8" stopOpacity=".3" /><stop offset="1" stopColor="#fff" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="132" rx="50" ry="6" fill="#000" opacity=".12" />
        <rect x="12" y="44" width="96" height="88" rx="16" fill="url(#glass)" stroke="#8aa3b0" strokeWidth="1.6" />
        <path d="M18 78 H102 V116 Q102 126 92 126 H28 Q18 126 18 116 Z" style={{ fill: 'var(--ink-now)' }} opacity=".94" />
        <path d="M32 24 H88 L92 46 H28 Z" fill="url(#glass)" stroke="#8aa3b0" strokeWidth="1.6" />
        <ellipse cx="60" cy="24" rx="29" ry="9" fill="#e6eef2" stroke="#8aa3b0" strokeWidth="1.6" />
        <ellipse id="mouth" cx="60" cy="25" rx="22" ry="6.4" style={{ fill: 'var(--ink-now)' }} />
        <ellipse id="ripple" cx="60" cy="25" rx="22" ry="6.4" />
        <path d="M22 56 V104" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </svg>
      <span className="dipme" aria-hidden="true">dip me →</span>
    </button>
  );
}
