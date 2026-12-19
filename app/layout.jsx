import './globals.css';
import { Caveat, Instrument_Serif } from 'next/font/google';

const hand = Caveat({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-hand', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });

export const metadata = {
  title: 'awaab · portfolio',
  description: 'Muhammad Awaab Anwar: full-stack developer. Web apps, Flutter mobile apps and e-commerce that work properly.'
};

const BOOT = "document.documentElement.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('rm');";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${hand.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <svg className="grain" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <filter id="grainf">
            <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0.2 0 0 0 0.8  0.2 0 0 0 0.8  0.2 0 0 0 0.78  0 0 0 0 1" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grainf)" />
        </svg>
        {children}
      </body>
    </html>
  );
}
