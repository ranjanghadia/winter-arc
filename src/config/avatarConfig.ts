/**
 * WINTER ARC — Premium Motivational Avatars Configuration
 * Contains 33 dark cinematic animal, fantasy, and warrior portraits
 * with motivational traits, color accents, local bundled WebP assets, and vector fallbacks.
 */

export type AvatarCategory = 'all' | 'wild' | 'fantasy' | 'warrior';
export type AvatarRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

export interface AvatarItem {
  id: string;
  name: string;
  motivation: string;
  trait: string; // Backward compatibility alias
  category: 'wild' | 'fantasy' | 'warrior';
  rarity: AvatarRarity;
  iconName:
    | 'Target'
    | 'Mountain'
    | 'Crown'
    | 'Zap'
    | 'Flame'
    | 'Dumbbell'
    | 'Leaf'
    | 'BarChart2'
    | 'BookOpen'
    | 'Shield'
    | 'Wind'
    | 'Compass'
    | 'Users'
    | 'Waves'
    | 'Star'
    | 'Sparkles'
    | 'Eye';
  iconColor: string; // e.g. text-cyan-400
  auraColor: string; // Tailwind ring & glow color
  borderColor: string;
  imageUrl: string;
  fallbackSvg: string;
}

// Generates an ultra-reliable, sleek SVG data URI for local offline rendering and zero-latency fallbacks
// Uses dark fantasy vector heraldry sigils and runic geometry (no emojis)
function generateAvatarSvg(title: string, archetype: string, auraColor: string, secondaryColor: string): string {
  // Vector crest path depending on archetype
  let sigilPath = '';
  switch (archetype) {
    case 'tiger':
    case 'panther':
    case 'leopard':
    case 'cheetah':
    case 'lynx':
      // Beast Fangs / Slash Crest
      sigilPath = `
        <path d="M 100 55 L 115 85 L 145 95 L 120 115 L 125 145 L 100 130 L 75 145 L 80 115 L 55 95 L 85 85 Z" fill="${auraColor}" opacity="0.9"/>
        <path d="M 88 80 L 100 102 L 112 80" stroke="#050a14" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M 94 110 L 100 120 L 106 110" stroke="#050a14" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      `;
      break;
    case 'wolf':
    case 'husky':
    case 'fox':
      // Wolf Crescent / Howl Runic Sigil
      sigilPath = `
        <path d="M 100 50 C 125 50 145 70 145 100 C 145 125 125 145 100 145 C 80 145 70 135 65 120 C 85 130 115 120 120 95 C 125 75 110 60 90 55 C 93 52 97 50 100 50 Z" fill="${auraColor}" opacity="0.85"/>
        <circle cx="85" cy="85" r="5" fill="${secondaryColor}"/>
        <path d="M 75 115 L 100 135 L 125 115" stroke="${auraColor}" stroke-width="2" stroke-linecap="round" fill="none"/>
      `;
      break;
    case 'eagle':
    case 'falcon':
    case 'owl':
    case 'raven':
    case 'phoenix':
      // Apex Wings / Feather Crest
      sigilPath = `
        <path d="M 100 60 L 118 85 L 150 78 L 135 105 L 155 125 L 125 125 L 100 145 L 75 125 L 45 125 L 65 105 L 50 78 L 82 85 Z" fill="${auraColor}" opacity="0.9"/>
        <circle cx="100" cy="98" r="8" fill="#050a14"/>
        <circle cx="100" cy="98" r="4" fill="${secondaryColor}"/>
      `;
      break;
    case 'bear':
    case 'gorilla':
    case 'rhino':
    case 'bull':
    case 'elephant':
      // Heavy Titan / Iron Aegis Crest
      sigilPath = `
        <path d="M 70 60 L 130 60 L 140 100 L 100 145 L 60 100 Z" fill="${auraColor}" opacity="0.85"/>
        <path d="M 80 72 L 120 72 L 128 100 L 100 132 L 72 100 Z" fill="#071324"/>
        <path d="M 100 78 L 100 125 M 82 95 L 118 95" stroke="${secondaryColor}" stroke-width="3" stroke-linecap="round"/>
      `;
      break;
    case 'dragon':
      // Mythic Dragon Rune
      sigilPath = `
        <path d="M 100 48 L 122 75 L 148 70 L 130 95 L 150 125 L 118 120 L 100 150 L 82 120 L 50 125 L 70 95 L 52 70 L 78 75 Z" fill="${auraColor}" opacity="0.9"/>
        <circle cx="100" cy="95" r="10" fill="#040914" stroke="${secondaryColor}" stroke-width="2"/>
        <circle cx="100" cy="95" r="4" fill="${auraColor}"/>
      `;
      break;
    case 'warrior':
    case 'samurai':
      // Blade / Dual Katanas Sigil
      sigilPath = `
        <path d="M 60 60 L 140 140 M 140 60 L 60 140" stroke="${auraColor}" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="16" fill="#071324" stroke="${secondaryColor}" stroke-width="2.5"/>
        <polygon points="100,88 108,100 100,112 92,100" fill="${auraColor}"/>
      `;
      break;
    case 'cobra':
    case 'serpent':
      // Coiled Cobra Hood Sigil
      sigilPath = `
        <path d="M 100 50 C 130 50 145 75 140 100 C 135 125 115 130 115 145 L 85 145 C 85 130 65 125 60 100 C 55 75 70 50 100 50 Z" fill="${auraColor}" opacity="0.85"/>
        <circle cx="88" cy="80" r="4" fill="#030712"/>
        <circle cx="112" cy="80" r="4" fill="#030712"/>
        <path d="M 96 100 L 100 118 L 104 100" stroke="#030712" stroke-width="2.5" fill="none"/>
      `;
      break;
    case 'crocodile':
      // Ancient Crocodile Jaws Crest
      sigilPath = `
        <path d="M 60 85 L 140 70 L 105 100 L 145 115 L 60 110 Z" fill="${auraColor}" opacity="0.85"/>
        <circle cx="75" cy="80" r="4" fill="${secondaryColor}"/>
      `;
      break;
    case 'bison':
    case 'ram':
      // Horned Beast Sigil
      sigilPath = `
        <path d="M 60 65 Q 100 45 140 65 Q 125 95 100 140 Q 75 95 60 65 Z" fill="${auraColor}" opacity="0.85"/>
        <path d="M 50 75 Q 75 55 100 70 Q 125 55 150 75" stroke="${secondaryColor}" stroke-width="3" fill="none" stroke-linecap="round"/>
      `;
      break;
    case 'horse':
    case 'stallion':
      // Swift Stallion Crest
      sigilPath = `
        <path d="M 85 55 Q 120 50 130 80 Q 140 110 100 145 Q 80 120 85 55 Z" fill="${auraColor}" opacity="0.85"/>
        <path d="M 75 70 Q 95 65 100 95" stroke="${secondaryColor}" stroke-width="2.5" fill="none"/>
      `;
      break;
    default:
      // Diamond Star / Arc Sigil
      sigilPath = `
        <polygon points="100,50 114,86 150,100 114,114 100,150 86,114 50,100 86,86" fill="${auraColor}" opacity="0.9"/>
        <circle cx="100" cy="100" r="6" fill="#050a14"/>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <defs>
      <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#0e1e38"/>
        <stop offset="65%" stop-color="#060c18"/>
        <stop offset="100%" stop-color="#020408"/>
      </radialGradient>
      <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${auraColor}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${auraColor}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${auraColor}"/>
        <stop offset="50%" stop-color="${secondaryColor}"/>
        <stop offset="100%" stop-color="${auraColor}"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <!-- Background Circle -->
    <circle cx="100" cy="100" r="96" fill="url(#bgGrad)"/>
    <!-- Outer Glow -->
    <circle cx="100" cy="100" r="88" fill="url(#glowGrad)"/>
    <!-- Outer Ring -->
    <circle cx="100" cy="100" r="90" fill="none" stroke="url(#ringGrad)" stroke-width="2.5" opacity="0.85"/>
    <!-- Inner Accent Ring -->
    <circle cx="100" cy="100" r="82" fill="none" stroke="${auraColor}" stroke-width="1.2" stroke-dasharray="4,6" opacity="0.5"/>
    <!-- Dark Fantasy Runic Glyph -->
    <g filter="url(#glow)">
      ${sigilPath}
    </g>
    <!-- Subtle Cold Arc Rim -->
    <path d="M 28 100 A 72 72 0 0 1 172 100" fill="none" stroke="${auraColor}" stroke-width="1.5" opacity="0.6"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const WINTER_ARC_AVATARS: AvatarItem[] = [
  // ==========================================
  // WILD BEASTS (22)
  // ==========================================
  {
    id: 'white-tiger',
    name: 'White Tiger',
    motivation: 'Relentless Focus',
    trait: 'Relentless Focus',
    rarity: 'Legendary',
    category: 'wild',
    iconName: 'Target',
    iconColor: 'text-cyan-400',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/white-tiger.webp',
    fallbackSvg: generateAvatarSvg('White Tiger', 'tiger', '#38bdf8', '#0284c7'),
  },
  {
    id: 'wolf',
    name: 'Wolf',
    motivation: 'Pack Discipline',
    trait: 'Pack Discipline',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Mountain',
    iconColor: 'text-sky-400',
    auraColor: '#0ea5e9',
    borderColor: 'border-sky-400',
    imageUrl: '/avatars/wolf.webp',
    fallbackSvg: generateAvatarSvg('Wolf', 'wolf', '#0ea5e9', '#0284c7'),
  },
  {
    id: 'lion',
    name: 'Lion',
    motivation: 'Dominant Leadership',
    trait: 'Dominant Leadership',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Crown',
    iconColor: 'text-amber-400',
    auraColor: '#f59e0b',
    borderColor: 'border-amber-400',
    imageUrl: '/avatars/lion.webp',
    fallbackSvg: generateAvatarSvg('Lion', 'tiger', '#f59e0b', '#d97706'),
  },
  {
    id: 'eagle',
    name: 'Eagle',
    motivation: 'Apex Vision',
    trait: 'Apex Vision',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Zap',
    iconColor: 'text-amber-300',
    auraColor: '#fbbf24',
    borderColor: 'border-amber-300',
    imageUrl: '/avatars/eagle.webp',
    fallbackSvg: generateAvatarSvg('Eagle', 'eagle', '#fbbf24', '#0284c7'),
  },
  {
    id: 'panther',
    name: 'Black Panther',
    motivation: 'Shadow Stalker',
    trait: 'Shadow Stalker',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Zap',
    iconColor: 'text-purple-400',
    auraColor: '#c084fc',
    borderColor: 'border-purple-400',
    imageUrl: '/avatars/panther.webp',
    fallbackSvg: generateAvatarSvg('Black Panther', 'panther', '#c084fc', '#9333ea'),
  },
  {
    id: 'snow-leopard',
    name: 'Snow Leopard',
    motivation: 'Silent Precision',
    trait: 'Silent Precision',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Mountain',
    iconColor: 'text-cyan-300',
    auraColor: '#22d3ee',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/snow-leopard.webp',
    fallbackSvg: generateAvatarSvg('Snow Leopard', 'leopard', '#22d3ee', '#0891b2'),
  },
  {
    id: 'cheetah',
    name: 'Cheetah',
    motivation: 'Explosive Speed',
    trait: 'Explosive Speed',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Zap',
    iconColor: 'text-amber-400',
    auraColor: '#fbbf24',
    borderColor: 'border-amber-400',
    imageUrl: '/avatars/cheetah.webp',
    fallbackSvg: generateAvatarSvg('Cheetah', 'cheetah', '#fbbf24', '#d97706'),
  },
  {
    id: 'lynx',
    name: 'Lynx',
    motivation: 'Acute Awareness',
    trait: 'Acute Awareness',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Eye',
    iconColor: 'text-emerald-400',
    auraColor: '#34d399',
    borderColor: 'border-emerald-400',
    imageUrl: '/avatars/lynx.webp',
    fallbackSvg: generateAvatarSvg('Lynx', 'lynx', '#34d399', '#059669'),
  },
  {
    id: 'bear',
    name: 'Bear',
    motivation: 'Unyielding Strength',
    trait: 'Unyielding Strength',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Dumbbell',
    iconColor: 'text-cyan-400',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/bear.webp',
    fallbackSvg: generateAvatarSvg('Bear', 'bear', '#38bdf8', '#0284c7'),
  },
  {
    id: 'gorilla',
    name: 'Gorilla',
    motivation: 'Raw Resilience',
    trait: 'Raw Resilience',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Dumbbell',
    iconColor: 'text-slate-300',
    auraColor: '#94a3b8',
    borderColor: 'border-slate-400',
    imageUrl: '/avatars/gorilla.webp',
    fallbackSvg: generateAvatarSvg('Gorilla', 'gorilla', '#94a3b8', '#475569'),
  },
  {
    id: 'fox',
    name: 'Fox',
    motivation: 'Cold Cunning',
    trait: 'Cold Cunning',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Flame',
    iconColor: 'text-orange-400',
    auraColor: '#fb923c',
    borderColor: 'border-orange-400',
    imageUrl: '/avatars/fox.webp',
    fallbackSvg: generateAvatarSvg('Fox', 'fox', '#fb923c', '#c2410c'),
  },
  {
    id: 'husky',
    name: 'Husky',
    motivation: 'Endurance Grit',
    trait: 'Endurance Grit',
    rarity: 'Common',
    category: 'wild',
    iconName: 'Users',
    iconColor: 'text-cyan-300',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/husky.webp',
    fallbackSvg: generateAvatarSvg('Husky', 'husky', '#38bdf8', '#0284c7'),
  },
  {
    id: 'owl',
    name: 'Owl',
    motivation: 'Night Insight',
    trait: 'Night Insight',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'BookOpen',
    iconColor: 'text-cyan-300',
    auraColor: '#67e8f9',
    borderColor: 'border-cyan-300',
    imageUrl: '/avatars/owl.webp',
    fallbackSvg: generateAvatarSvg('Owl', 'owl', '#67e8f9', '#0284c7'),
  },
  {
    id: 'falcon',
    name: 'Falcon',
    motivation: 'Quick Precision',
    trait: 'Quick Precision',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Target',
    iconColor: 'text-amber-300',
    auraColor: '#f59e0b',
    borderColor: 'border-amber-300',
    imageUrl: '/avatars/falcon.webp',
    fallbackSvg: generateAvatarSvg('Falcon', 'falcon', '#f59e0b', '#d97706'),
  },
  {
    id: 'raven',
    name: 'Raven',
    motivation: 'Strategic Mind',
    trait: 'Strategic Mind',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Eye',
    iconColor: 'text-indigo-400',
    auraColor: '#818cf8',
    borderColor: 'border-indigo-400',
    imageUrl: '/avatars/raven.webp',
    fallbackSvg: generateAvatarSvg('Raven', 'raven', '#818cf8', '#4338ca'),
  },
  {
    id: 'stag',
    name: 'Stag',
    motivation: 'Calm Power',
    trait: 'Calm Power',
    rarity: 'Common',
    category: 'wild',
    iconName: 'Leaf',
    iconColor: 'text-emerald-400',
    auraColor: '#34d399',
    borderColor: 'border-emerald-400',
    imageUrl: '/avatars/stag.webp',
    fallbackSvg: generateAvatarSvg('Stag', 'default', '#34d399', '#059669'),
  },
  {
    id: 'bull',
    name: 'Bull',
    motivation: 'Unstoppable Drive',
    trait: 'Unstoppable Drive',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'BarChart2',
    iconColor: 'text-orange-400',
    auraColor: '#fb923c',
    borderColor: 'border-orange-400',
    imageUrl: '/avatars/bull.webp',
    fallbackSvg: generateAvatarSvg('Bull', 'bull', '#fb923c', '#ea580c'),
  },
  {
    id: 'stallion',
    name: 'Stallion',
    motivation: 'Untamed Will',
    trait: 'Untamed Will',
    rarity: 'Common',
    category: 'wild',
    iconName: 'Wind',
    iconColor: 'text-sky-300',
    auraColor: '#38bdf8',
    borderColor: 'border-sky-400',
    imageUrl: '/avatars/stallion.webp',
    fallbackSvg: generateAvatarSvg('Stallion', 'stallion', '#38bdf8', '#0369a1'),
  },
  {
    id: 'elephant',
    name: 'Elephant',
    motivation: 'Unshakable Will',
    trait: 'Unshakable Will',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Star',
    iconColor: 'text-cyan-300',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/elephant.webp',
    fallbackSvg: generateAvatarSvg('Elephant', 'elephant', '#38bdf8', '#0284c7'),
  },
  {
    id: 'rhino',
    name: 'Rhino',
    motivation: 'Iron Determination',
    trait: 'Iron Determination',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Shield',
    iconColor: 'text-slate-300',
    auraColor: '#94a3b8',
    borderColor: 'border-slate-400',
    imageUrl: '/avatars/rhino.webp',
    fallbackSvg: generateAvatarSvg('Rhino', 'rhino', '#94a3b8', '#64748b'),
  },
  {
    id: 'shark',
    name: 'Shark',
    motivation: 'Relentless Momentum',
    trait: 'Relentless Momentum',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Waves',
    iconColor: 'text-cyan-400',
    auraColor: '#06b6d4',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/shark.webp',
    fallbackSvg: generateAvatarSvg('Shark', 'default', '#06b6d4', '#0891b2'),
  },
  {
    id: 'honey-badger',
    name: 'Honey Badger',
    motivation: 'Fearless Persistence',
    trait: 'Fearless Persistence',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Flame',
    iconColor: 'text-orange-400',
    auraColor: '#f97316',
    borderColor: 'border-orange-400',
    imageUrl: '/avatars/honey-badger.webp',
    fallbackSvg: generateAvatarSvg('Honey Badger', 'bear', '#f97316', '#ea580c'),
  },
  {
    id: 'cobra',
    name: 'Cobra',
    motivation: 'Lethal Patience',
    trait: 'Lethal Patience',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Target',
    iconColor: 'text-emerald-400',
    auraColor: '#10b981',
    borderColor: 'border-emerald-400',
    imageUrl: '/avatars/cobra.webp',
    fallbackSvg: generateAvatarSvg('Cobra', 'cobra', '#10b981', '#047857'),
  },
  {
    id: 'wolverine',
    name: 'Wolverine',
    motivation: 'Savage Tenacity',
    trait: 'Savage Tenacity',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Dumbbell',
    iconColor: 'text-amber-400',
    auraColor: '#f59e0b',
    borderColor: 'border-amber-400',
    imageUrl: '/avatars/wolverine.webp',
    fallbackSvg: generateAvatarSvg('Wolverine', 'bear', '#f59e0b', '#b45309'),
  },
  {
    id: 'hyena',
    name: 'Hyena',
    motivation: 'Cunning Grit',
    trait: 'Cunning Grit',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Zap',
    iconColor: 'text-amber-500',
    auraColor: '#d97706',
    borderColor: 'border-amber-500',
    imageUrl: '/avatars/hyena.webp',
    fallbackSvg: generateAvatarSvg('Hyena', 'wolf', '#d97706', '#92400e'),
  },
  {
    id: 'crocodile',
    name: 'Crocodile',
    motivation: 'Ancient Ambush',
    trait: 'Ancient Ambush',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Waves',
    iconColor: 'text-emerald-500',
    auraColor: '#059669',
    borderColor: 'border-emerald-500',
    imageUrl: '/avatars/crocodile.webp',
    fallbackSvg: generateAvatarSvg('Crocodile', 'crocodile', '#059669', '#064e3b'),
  },
  {
    id: 'bison',
    name: 'Bison',
    motivation: 'Crushing Might',
    trait: 'Crushing Might',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Shield',
    iconColor: 'text-amber-600',
    auraColor: '#d97706',
    borderColor: 'border-amber-600',
    imageUrl: '/avatars/bison.webp',
    fallbackSvg: generateAvatarSvg('Bison', 'bison', '#d97706', '#78350f'),
  },
  {
    id: 'ram',
    name: 'Ram',
    motivation: 'Mountain Siege',
    trait: 'Mountain Siege',
    rarity: 'Rare',
    category: 'wild',
    iconName: 'Mountain',
    iconColor: 'text-slate-300',
    auraColor: '#94a3b8',
    borderColor: 'border-slate-400',
    imageUrl: '/avatars/ram.webp',
    fallbackSvg: generateAvatarSvg('Ram', 'ram', '#94a3b8', '#475569'),
  },
  {
    id: 'jaguar',
    name: 'Jaguar',
    motivation: 'Apex Ambush',
    trait: 'Apex Ambush',
    rarity: 'Epic',
    category: 'wild',
    iconName: 'Eye',
    iconColor: 'text-amber-400',
    auraColor: '#f59e0b',
    borderColor: 'border-amber-400',
    imageUrl: '/avatars/jaguar.webp',
    fallbackSvg: generateAvatarSvg('Jaguar', 'leopard', '#f59e0b', '#b45309'),
  },

  // ==========================================
  // MYTHIC & FANTASY (10)
  // ==========================================
  {
    id: 'dragon',
    name: 'Dragon',
    motivation: 'Mythic Sovereign',
    trait: 'Mythic Sovereign',
    rarity: 'Mythic',
    category: 'fantasy',
    iconName: 'Flame',
    iconColor: 'text-cyan-300',
    auraColor: '#22d3ee',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/dragon.webp',
    fallbackSvg: generateAvatarSvg('Dragon', 'dragon', '#22d3ee', '#0891b2'),
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    motivation: 'Rise Again',
    trait: 'Rise Again',
    rarity: 'Mythic',
    category: 'fantasy',
    iconName: 'Flame',
    iconColor: 'text-rose-400',
    auraColor: '#f43f5e',
    borderColor: 'border-rose-400',
    imageUrl: '/avatars/phoenix.webp',
    fallbackSvg: generateAvatarSvg('Phoenix', 'phoenix', '#f43f5e', '#fb923c'),
  },
  {
    id: 'ice-wolf',
    name: 'Ice Wolf',
    motivation: 'Winter Sovereignty',
    trait: 'Winter Sovereignty',
    rarity: 'Epic',
    category: 'fantasy',
    iconName: 'Mountain',
    iconColor: 'text-cyan-300',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/ice-wolf.webp',
    fallbackSvg: generateAvatarSvg('Ice Wolf', 'wolf', '#38bdf8', '#0284c7'),
  },
  {
    id: 'shadow-wolf',
    name: 'Shadow Wolf',
    motivation: 'Silent Predator',
    trait: 'Silent Predator',
    rarity: 'Epic',
    category: 'fantasy',
    iconName: 'Eye',
    iconColor: 'text-purple-400',
    auraColor: '#a855f7',
    borderColor: 'border-purple-400',
    imageUrl: '/avatars/shadow-wolf.webp',
    fallbackSvg: generateAvatarSvg('Shadow Wolf', 'wolf', '#a855f7', '#6b21a8'),
  },
  {
    id: 'frost-tiger',
    name: 'Frost Tiger',
    motivation: 'Blizzard Monarch',
    trait: 'Blizzard Monarch',
    rarity: 'Legendary',
    category: 'fantasy',
    iconName: 'Target',
    iconColor: 'text-cyan-400',
    auraColor: '#22d3ee',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/frost-tiger.webp',
    fallbackSvg: generateAvatarSvg('Frost Tiger', 'tiger', '#22d3ee', '#0891b2'),
  },
  {
    id: 'fire-phoenix',
    name: 'Fire Phoenix',
    motivation: 'Rise Again',
    trait: 'Rise Again',
    rarity: 'Mythic',
    category: 'fantasy',
    iconName: 'Flame',
    iconColor: 'text-rose-400',
    auraColor: '#f43f5e',
    borderColor: 'border-rose-400',
    imageUrl: '/avatars/fire-phoenix.webp',
    fallbackSvg: generateAvatarSvg('Fire Phoenix', 'phoenix', '#f43f5e', '#fb923c'),
  },
  {
    id: 'ice-dragon',
    name: 'Ice Dragon',
    motivation: 'Eternal Dominance',
    trait: 'Eternal Dominance',
    rarity: 'Mythic',
    category: 'fantasy',
    iconName: 'Flame',
    iconColor: 'text-cyan-300',
    auraColor: '#22d3ee',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/ice-dragon.webp',
    fallbackSvg: generateAvatarSvg('Ice Dragon', 'dragon', '#22d3ee', '#0891b2'),
  },
  {
    id: 'thunder-eagle',
    name: 'Thunder Eagle',
    motivation: 'Storm Breaker',
    trait: 'Storm Breaker',
    rarity: 'Legendary',
    category: 'fantasy',
    iconName: 'Zap',
    iconColor: 'text-amber-300',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/thunder-eagle.webp',
    fallbackSvg: generateAvatarSvg('Thunder Eagle', 'eagle', '#38bdf8', '#facc15'),
  },
  {
    id: 'shadow-panther',
    name: 'Shadow Panther',
    motivation: 'Ghost Strike',
    trait: 'Ghost Strike',
    rarity: 'Epic',
    category: 'fantasy',
    iconName: 'Zap',
    iconColor: 'text-teal-400',
    auraColor: '#2dd4bf',
    borderColor: 'border-teal-400',
    imageUrl: '/avatars/shadow-panther.webp',
    fallbackSvg: generateAvatarSvg('Shadow Panther', 'panther', '#2dd4bf', '#0f766e'),
  },
  {
    id: 'frost-bear',
    name: 'Frost Bear',
    motivation: 'Absolute Cold',
    trait: 'Absolute Cold',
    rarity: 'Legendary',
    category: 'fantasy',
    iconName: 'Dumbbell',
    iconColor: 'text-cyan-300',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/frost-bear.webp',
    fallbackSvg: generateAvatarSvg('Frost Bear', 'bear', '#38bdf8', '#0284c7'),
  },

  // ==========================================
  // WARRIORS (3)
  // ==========================================
  {
    id: 'samurai',
    name: 'Samurai',
    motivation: 'Code of Steel',
    trait: 'Code of Steel',
    rarity: 'Legendary',
    category: 'warrior',
    iconName: 'Shield',
    iconColor: 'text-rose-400',
    auraColor: '#e11d48',
    borderColor: 'border-rose-400',
    imageUrl: '/avatars/samurai.webp',
    fallbackSvg: generateAvatarSvg('Samurai', 'samurai', '#e11d48', '#be123c'),
  },
  {
    id: 'shadow-warrior',
    name: 'Shadow Warrior',
    motivation: 'Night Walker',
    trait: 'Night Walker',
    rarity: 'Legendary',
    category: 'warrior',
    iconName: 'Shield',
    iconColor: 'text-cyan-400',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/shadow-warrior.webp',
    fallbackSvg: generateAvatarSvg('Shadow Warrior', 'warrior', '#38bdf8', '#0284c7'),
  },
  {
    id: 'ice-guardian',
    name: 'Ice Guardian',
    motivation: 'Frost Aegis',
    trait: 'Frost Aegis',
    rarity: 'Mythic',
    category: 'warrior',
    iconName: 'Shield',
    iconColor: 'text-cyan-300',
    auraColor: '#22d3ee',
    borderColor: 'border-cyan-400',
    imageUrl: '/avatars/ice-guardian.webp',
    fallbackSvg: generateAvatarSvg('Ice Guardian', 'warrior', '#22d3ee', '#0284c7'),
  },
];

export const DEFAULT_AVATAR_ID = 'white-tiger';

export function getAvatarById(avatarIdOrUrl?: string): AvatarItem {
  if (!avatarIdOrUrl) {
    return WINTER_ARC_AVATARS[0];
  }

  const cleanKey = avatarIdOrUrl.trim().toLowerCase();

  // 1. Exact ID match
  const byId = WINTER_ARC_AVATARS.find((a) => a.id.toLowerCase() === cleanKey);
  if (byId) return byId;

  // 2. Exact image or fallback URL match
  const byUrl = WINTER_ARC_AVATARS.find(
    (a) => a.imageUrl.toLowerCase() === cleanKey || a.fallbackSvg === avatarIdOrUrl
  );
  if (byUrl) return byUrl;

  // 3. Exact filename match without extension (e.g. '/avatars/ice-wolf.webp' -> 'ice-wolf')
  const filename = cleanKey.split('/').pop()?.split('?')[0]?.replace(/\.(webp|png|jpg|jpeg|svg)$/i, '');
  if (filename) {
    const byFilename = WINTER_ARC_AVATARS.find((a) => a.id.toLowerCase() === filename);
    if (byFilename) return byFilename;
  }

  // 4. Match by specific ID with word boundary or descending length (avoids 'ice-wolf' matching 'wolf')
  const sortedBySpecificity = [...WINTER_ARC_AVATARS].sort((a, b) => b.id.length - a.id.length);
  for (const item of sortedBySpecificity) {
    if (cleanKey.includes(item.id.toLowerCase())) {
      return item;
    }
  }

  // 5. Custom avatar fallback if external URL provided
  return {
    id: 'custom',
    name: 'Custom Warrior',
    motivation: 'Unstoppable',
    trait: 'Unstoppable',
    category: 'warrior',
    rarity: 'Legendary',
    iconName: 'Target',
    iconColor: 'text-cyan-400',
    auraColor: '#38bdf8',
    borderColor: 'border-cyan-400',
    imageUrl: avatarIdOrUrl,
    fallbackSvg: generateAvatarSvg('Warrior', 'warrior', '#38bdf8', '#0284c7'),
  };
}