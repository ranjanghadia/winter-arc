import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

interface AvatarStyle {
  auraColor: string;
  secondaryColor: string;
  glowType: 'frost' | 'flame' | 'void' | 'solar' | 'nature' | 'iron';
}

const AVATAR_STYLES: Record<string, AvatarStyle> = {
  // Wild Beasts
  'white-tiger': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },
  'wolf': { auraColor: '#0ea5e9', secondaryColor: '#0369a1', glowType: 'frost' },
  'lion': { auraColor: '#f59e0b', secondaryColor: '#d97706', glowType: 'solar' },
  'eagle': { auraColor: '#fbbf24', secondaryColor: '#0284c7', glowType: 'solar' },
  'panther': { auraColor: '#c084fc', secondaryColor: '#7e22ce', glowType: 'void' },
  'snow-leopard': { auraColor: '#22d3ee', secondaryColor: '#0891b2', glowType: 'frost' },
  'cheetah': { auraColor: '#fbbf24', secondaryColor: '#d97706', glowType: 'solar' },
  'lynx': { auraColor: '#34d399', secondaryColor: '#059669', glowType: 'nature' },
  'bear': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },
  'gorilla': { auraColor: '#94a3b8', secondaryColor: '#475569', glowType: 'iron' },
  'fox': { auraColor: '#fb923c', secondaryColor: '#ea580c', glowType: 'flame' },
  'husky': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },
  'owl': { auraColor: '#67e8f9', secondaryColor: '#0284c7', glowType: 'frost' },
  'falcon': { auraColor: '#f59e0b', secondaryColor: '#b45309', glowType: 'solar' },
  'raven': { auraColor: '#818cf8', secondaryColor: '#4338ca', glowType: 'void' },
  'stag': { auraColor: '#34d399', secondaryColor: '#059669', glowType: 'nature' },
  'bull': { auraColor: '#fb923c', secondaryColor: '#c2410c', glowType: 'flame' },
  'horse': { auraColor: '#38bdf8', secondaryColor: '#0369a1', glowType: 'frost' },
  'elephant': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },
  'rhino': { auraColor: '#94a3b8', secondaryColor: '#64748b', glowType: 'iron' },
  'shark': { auraColor: '#06b6d4', secondaryColor: '#0891b2', glowType: 'frost' },
  'honey-badger': { auraColor: '#f97316', secondaryColor: '#c2410c', glowType: 'flame' },

  // Mythic & Hybrid
  'ice-wolf': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },
  'shadow-wolf': { auraColor: '#a855f7', secondaryColor: '#581c87', glowType: 'void' },
  'frost-tiger': { auraColor: '#22d3ee', secondaryColor: '#0891b2', glowType: 'frost' },
  'fire-phoenix': { auraColor: '#f43f5e', secondaryColor: '#ea580c', glowType: 'flame' },
  'ice-dragon': { auraColor: '#22d3ee', secondaryColor: '#0284c7', glowType: 'frost' },
  'thunder-eagle': { auraColor: '#38bdf8', secondaryColor: '#facc15', glowType: 'solar' },
  'shadow-panther': { auraColor: '#2dd4bf', secondaryColor: '#0f766e', glowType: 'void' },
  'frost-bear': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'frost' },

  // Warriors
  'samurai': { auraColor: '#e11d48', secondaryColor: '#9f1239', glowType: 'flame' },
  'shadow-warrior': { auraColor: '#38bdf8', secondaryColor: '#0284c7', glowType: 'void' },
  'ice-guardian': { auraColor: '#22d3ee', secondaryColor: '#0891b2', glowType: 'frost' },
};

function generateOverlaySvg(style: AvatarStyle): Buffer {
  const { auraColor, secondaryColor } = style;
  const width = 400;
  const height = 400;

  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Dark fantasy corner vignette mask -->
        <radialGradient id="vignette" cx="50%" cy="50%" r="50%">
          <stop offset="38%" stop-color="#000000" stop-opacity="0" />
          <stop offset="72%" stop-color="#030712" stop-opacity="0.5" />
          <stop offset="94%" stop-color="#020408" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#010204" stop-opacity="0.98" />
        </radialGradient>

        <!-- Dynamic elemental glow ring -->
        <radialGradient id="rimGlow" cx="50%" cy="50%" r="50%">
          <stop offset="78%" stop-color="${auraColor}" stop-opacity="0" />
          <stop offset="92%" stop-color="${auraColor}" stop-opacity="0.4" />
          <stop offset="98%" stop-color="${auraColor}" stop-opacity="0.75" />
          <stop offset="100%" stop-color="${secondaryColor}" stop-opacity="0.9" />
        </radialGradient>

        <linearGradient id="arcRing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${auraColor}" stop-opacity="0.9"/>
          <stop offset="50%" stop-color="${secondaryColor}" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="${auraColor}" stop-opacity="0.95"/>
        </linearGradient>

        <filter id="energyGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- 1. Dark Fantasy Vignette Overlay -->
      <rect width="${width}" height="${height}" fill="url(#vignette)" />

      <!-- 2. Dark Fantasy Cold Tone Atmosphere (subtle icy arc light) -->
      <ellipse cx="200" cy="40" rx="140" ry="40" fill="${auraColor}" opacity="0.12" filter="url(#energyGlow)"/>

      <!-- 3. RPG Character Circular Border Frame -->
      <circle cx="200" cy="200" r="192" fill="none" stroke="url(#rimGlow)" stroke-width="12" />
      <circle cx="200" cy="200" r="194" fill="none" stroke="url(#arcRing)" stroke-width="2" />
      <circle cx="200" cy="200" r="184" fill="none" stroke="${auraColor}" stroke-width="1" stroke-dasharray="3,7" opacity="0.55" />

      <!-- 4. Cardinal Runic Ticks & Accents -->
      <line x1="200" y1="2" x2="200" y2="16" stroke="${auraColor}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="200" y1="384" x2="200" y2="398" stroke="${auraColor}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="2" y1="200" x2="16" y2="200" stroke="${auraColor}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="384" y1="200" x2="398" y2="200" stroke="${auraColor}" stroke-width="2.5" stroke-linecap="round" />

      <!-- Corner Energy Sparkles -->
      <circle cx="200" cy="188" r="1.5" fill="${auraColor}" opacity="0.8" />
      <circle cx="188" cy="200" r="1.5" fill="${auraColor}" opacity="0.8" />
      <circle cx="212" cy="200" r="1.5" fill="${auraColor}" opacity="0.8" />
    </svg>
  `;

  return Buffer.from(svg);
}

async function enhanceAllAvatars() {
  const avatarsDir = path.join(process.cwd(), 'public', 'avatars');
  const files = fs.readdirSync(avatarsDir).filter((f) => f.endsWith('.webp'));

  console.log(`Found ${files.length} avatar files in ${avatarsDir}`);

  let updatedCount = 0;

  for (const file of files) {
    const id = file.replace('.webp', '');
    const style = AVATAR_STYLES[id] || {
      auraColor: '#38bdf8',
      secondaryColor: '#0284c7',
      glowType: 'frost',
    };

    const filePath = path.join(avatarsDir, file);
    const backupPath = path.join(avatarsDir, `${file}.orig`);

    // Keep an initial backup if not already present
    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(filePath, backupPath);
    }

    const overlaySvg = generateOverlaySvg(style);

    // Apply digital painting contrast curve + saturation boost + unsharp mask + dark fantasy overlay
    await sharp(backupPath)
      .resize(400, 400, { fit: 'cover', position: 'center' })
      .modulate({
        brightness: 1.04,
        saturation: 1.18,
      })
      .linear(1.1, -12) // increase contrast (steepen slope, deepen blacks)
      .sharpen({
        sigma: 1.4,
        m1: 1.1,
        m2: 2.2,
      })
      .composite([
        { input: overlaySvg, blend: 'over' }
      ])
      .webp({ quality: 92 })
      .toFile(filePath);

    updatedCount++;
    console.log(`[${updatedCount}/${files.length}] Enhanced avatar portrait: ${file} with ${style.glowType} aura (${style.auraColor})`);
  }

  console.log(`Successfully upgraded all ${updatedCount} avatars to dark-fantasy RPG game portraits!`);
}

enhanceAllAvatars().catch((err) => {
  console.error('Error enhancing avatars:', err);
  process.exit(1);
});
