// The SVG layer the pen draws into, plus the fountain pen itself (inline SVG, nib tip at the bottom centre).
export default function PenLayer() {
  return (
    <>
      <svg id="ink" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" />
      <div id="pen" aria-hidden="true">
        <svg viewBox="0 0 44 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="barrel" x1="0" x2="1"><stop offset="0" stopColor="#050a20" /><stop offset=".18" stopColor="#1a2766" /><stop offset=".33" stopColor="#5a70c8" /><stop offset=".5" stopColor="#1b2a72" /><stop offset="1" stopColor="#050a20" /></linearGradient>
            <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stopColor="#8a6a1d" /><stop offset=".35" stopColor="#f5dc8b" /><stop offset=".7" stopColor="#c19a35" /><stop offset="1" stopColor="#7a5a14" /></linearGradient>
            <linearGradient id="steel" x1="0" x2="1"><stop offset="0" stopColor="#e9edf1" /><stop offset=".45" stopColor="#ffffff" /><stop offset=".75" stopColor="#9aa3ad" /><stop offset="1" stopColor="#5b636d" /></linearGradient>
          </defs>
          <path d="M7 16 Q7 1 22 1 Q37 1 37 16 L37 204 L7 204 Z" fill="url(#barrel)" />
          <path d="M30 14 H34 V118 Q34 124 31 124 H30 Z" fill="url(#gold)" />
          <circle cx="32" cy="127" r="3.4" fill="url(#gold)" />
          <rect x="6" y="150" width="32" height="6" rx="2" fill="url(#gold)" />
          <rect x="6" y="198" width="32" height="6" rx="2" fill="url(#gold)" />
          <path d="M10 206 H34 L30 252 H14 Z" fill="url(#barrel)" />
          <rect x="13" y="251" width="18" height="6" rx="2" fill="url(#gold)" />
          <path d="M14 257 H30 Q32 276 22 300 Q12 276 14 257 Z" fill="url(#steel)" stroke="#6d7580" strokeWidth=".6" />
          <path d="M22 274 V299" stroke="#3a4048" strokeWidth=".9" strokeLinecap="round" />
          <circle cx="22" cy="269" r="2.2" fill="#2d3238" />
        </svg>
      </div>
    </>
  );
}
