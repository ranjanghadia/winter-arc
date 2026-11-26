import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Brand SVG (for browser tabs and vector display)
const brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
      <stop offset="0%" stop-color="#0f1f3d" />
      <stop offset="60%" stop-color="#070c18" />
      <stop offset="100%" stop-color="#03060c" />
    </radialGradient>
    <linearGradient id="iceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="40%" stop-color="#67e8f9" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0.2" />
    </linearGradient>
    <filter id="iceGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="512" height="512" rx="104" fill="url(#bgGrad)" />
  <rect width="504" height="504" x="4" y="4" rx="100" fill="none" stroke="#38bdf8" stroke-opacity="0.18" stroke-width="2" />

  <!-- Outer subtle circular frost ring -->
  <circle cx="256" cy="256" r="180" fill="none" stroke="#38bdf8" stroke-opacity="0.12" stroke-width="2" stroke-dasharray="6 8" />
  <circle cx="256" cy="256" r="140" fill="none" stroke="#22d3ee" stroke-opacity="0.1" stroke-width="1.5" />

  <!-- Snowflake / Arc Star Assembly (6-point radial symmetry) -->
  <g transform="translate(256, 256)" filter="url(#iceGlow)">
    <!-- 6 main branches with chevrons -->
    ${[0, 60, 120, 180, 240, 300].map(angle => `
      <g transform="rotate(${angle})">
        <!-- Main spine line -->
        <line x1="0" y1="-30" x2="0" y2="-175" stroke="url(#iceGrad)" stroke-width="8" stroke-linecap="round" />
        <!-- Arrowhead cap -->
        <polygon points="0,-190 -12,-168 12,-168" fill="url(#iceGrad)" />
        <!-- Outer branch chevron -->
        <path d="M-28,-130 L0,-146 L28,-130" fill="none" stroke="url(#iceGrad)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Mid branch chevron -->
        <path d="M-36,-88 L0,-108 L36,-88" fill="none" stroke="url(#iceGrad)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Inner subtle accent diamond -->
        <polygon points="0,-52 -10,-42 0,-32 10,-42" fill="#38bdf8" fill-opacity="0.6" />
      </g>
    `).join('')}

    <!-- Central Arc Diamond Matrix -->
    <circle cx="0" cy="0" r="42" fill="#030712" stroke="#38bdf8" stroke-width="3.5" />
    <polygon points="0,-28 24,0 0,28 -24,0" fill="url(#iceGrad)" />
    <circle cx="0" cy="0" r="7" fill="#ffffff" />
  </g>
</svg>`;

// 2. Maskable SVG with safe padding (20% padding around all sides)
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bgGradM" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
      <stop offset="0%" stop-color="#0f1f3d" />
      <stop offset="60%" stop-color="#070c18" />
      <stop offset="100%" stop-color="#03060c" />
    </radialGradient>
    <linearGradient id="iceGradM" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="40%" stop-color="#67e8f9" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
    <filter id="iceGlowM" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Full-bleed background for maskable -->
  <rect width="512" height="512" fill="url(#bgGradM)" />

  <!-- Outer subtle circular frost ring inside safe area -->
  <circle cx="256" cy="256" r="145" fill="none" stroke="#38bdf8" stroke-opacity="0.15" stroke-width="2" stroke-dasharray="6 8" />

  <!-- Scaled down (0.75) for 20% margin safe zone -->
  <g transform="translate(256, 256) scale(0.72)" filter="url(#iceGlowM)">
    ${[0, 60, 120, 180, 240, 300].map(angle => `
      <g transform="rotate(${angle})">
        <line x1="0" y1="-30" x2="0" y2="-175" stroke="url(#iceGradM)" stroke-width="8" stroke-linecap="round" />
        <polygon points="0,-190 -12,-168 12,-168" fill="url(#iceGradM)" />
        <path d="M-28,-130 L0,-146 L28,-130" fill="none" stroke="url(#iceGradM)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M-36,-88 L0,-108 L36,-88" fill="none" stroke="url(#iceGradM)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
        <polygon points="0,-52 -10,-42 0,-32 10,-42" fill="#38bdf8" fill-opacity="0.6" />
      </g>
    `).join('')}

    <circle cx="0" cy="0" r="42" fill="#030712" stroke="#38bdf8" stroke-width="3.5" />
    <polygon points="0,-28 24,0 0,28 -24,0" fill="url(#iceGradM)" />
    <circle cx="0" cy="0" r="7" fill="#ffffff" />
  </g>
</svg>`;

async function generate() {
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), brandSvg, 'utf8');
  console.log('Saved public/icon.svg');

  // Generate 512x512 standard
  await sharp(Buffer.from(brandSvg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));
  console.log('Saved public/pwa-512x512.png');

  // Generate 192x192 standard
  await sharp(Buffer.from(brandSvg))
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));
  console.log('Saved public/pwa-192x192.png');

  // Generate 180x180 for iOS Apple Touch Icon
  await sharp(Buffer.from(brandSvg))
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Saved public/apple-touch-icon.png');

  // Generate 64x64 and 32x32 favicon
  await sharp(Buffer.from(brandSvg))
    .resize(32, 32)
    .png()
    .toFile(path.join(publicDir, 'favicon.png'));
  console.log('Saved public/favicon.png');

  // Generate 512x512 maskable icon
  await sharp(Buffer.from(maskableSvg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Saved public/pwa-maskable-512x512.png');

  console.log('All icons generated successfully!');
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
