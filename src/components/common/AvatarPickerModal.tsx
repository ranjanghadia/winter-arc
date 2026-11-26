import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  WINTER_ARC_AVATARS,
  AvatarItem,
  AvatarCategory,
  getAvatarById,
} from '../../config/avatarConfig';
import {
  X,
  Check,
  Target,
  Mountain,
  Crown,
  Zap,
  Flame,
  Dumbbell,
  Leaf,
  BarChart2,
  BookOpen,
  Shield,
  Wind,
  Compass,
  Users,
  Waves,
  Star,
  Sparkles,
  Eye,
} from 'lucide-react';

interface AvatarPickerModalProps {
  isOpen: boolean;
  currentAvatarId?: string;
  onClose: () => void;
  onSelectAvatar: (avatar: AvatarItem) => Promise<void> | void;
  title?: string;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  currentAvatarId,
  onClose,
  onSelectAvatar,
  title = 'Select Arc Avatar',
}) => {
  const [selectedId, setSelectedId] = useState(currentAvatarId || 'white-tiger');
  const [selectedCategory, setSelectedCategory] = useState<AvatarCategory>('all');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const filteredAvatars = selectedCategory === 'all'
    ? WINTER_ARC_AVATARS
    : WINTER_ARC_AVATARS.filter((a) => a.category === selectedCategory);

  const activeAvatar = getAvatarById(selectedId);

  const handleSave = async (avatarToSave?: AvatarItem) => {
    setIsSaving(true);
    const chosen = avatarToSave || activeAvatar;
    try {
      await onSelectAvatar(chosen);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const renderTraitIcon = (iconName: AvatarItem['iconName'], colorClass: string) => {
    const props = { className: `w-3 h-3 ${colorClass} shrink-0` };
    switch (iconName) {
      case 'Target': return <Target {...props} />;
      case 'Mountain': return <Mountain {...props} />;
      case 'Crown': return <Crown {...props} />;
      case 'Zap': return <Zap {...props} />;
      case 'Flame': return <Flame {...props} />;
      case 'Dumbbell': return <Dumbbell {...props} />;
      case 'Leaf': return <Leaf {...props} />;
      case 'BarChart2': return <BarChart2 {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Shield': return <Shield {...props} />;
      case 'Wind': return <Wind {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'Users': return <Users {...props} />;
      case 'Waves': return <Waves {...props} />;
      case 'Star': return <Star {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      case 'Eye': return <Eye {...props} />;
      default: return <Target {...props} />;
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-[96vw] max-w-[1600px] 2xl:max-w-[1720px] h-[92dvh] max-h-[92dvh] flex flex-col bg-[#070e1b] border border-cyan-500/30 rounded-3xl shadow-[0_0_60px_rgba(34,211,238,0.25)] overflow-hidden">
        {/* Independent Top Action Bar: User can directly apply active selection at ANY time without scrolling */}
        <div className="flex flex-col md:flex-row items-center justify-between p-3.5 sm:p-4.5 border-b border-cyan-500/20 shrink-0 bg-slate-950/95 gap-3 z-30 shadow-md">
          {/* Left: Brand title & active preview */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="text-[10px] font-mono-nums uppercase text-cyan-400 tracking-wider font-extrabold flex items-center gap-1.5">
                <span>WINTER ARC SPIRIT</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{filteredAvatars.length} ARCHETYPES</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                {title}
              </h2>
            </div>
          </div>

          {/* Center-Right: Selected Avatar Live Badge & Independent Set Button */}
          <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
            {/* Quick Live Preview of Current Selection in Header */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/30">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-cyan-400 shrink-0 bg-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]">
                <img
                  src={activeAvatar.imageUrl}
                  alt={activeAvatar.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = activeAvatar.fallbackSvg;
                  }}
                />
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                  <span>{activeAvatar.name}</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-bold">
                    {activeAvatar.rarity}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                  {activeAvatar.motivation || activeAvatar.trait}
                </div>
              </div>
            </div>

            {/* Prominent Independent SET ACTIVE AVATAR Button (Independent at top!) */}
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={isSaving || !selectedId}
              className="px-5 sm:px-7 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.55)] hover:shadow-[0_0_35px_rgba(34,211,238,0.75)] active:scale-95 cursor-pointer disabled:opacity-50 min-h-[42px]"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSaving ? 'Applying...' : `Set ${activeAvatar.name} as Active`}</span>
            </button>

            <button
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close avatar modal"
              className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400/50 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs (Fixed below header, horizontal scrolling if narrow) */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 border-b border-cyan-500/10 overflow-x-auto no-scrollbar shrink-0 bg-slate-950/70">
          {[
            { key: 'all' as AvatarCategory, label: 'All Avatars', count: WINTER_ARC_AVATARS.length },
            { key: 'wild' as AvatarCategory, label: 'Wild Beasts', count: WINTER_ARC_AVATARS.filter((a) => a.category === 'wild').length },
            { key: 'fantasy' as AvatarCategory, label: 'Mythic', count: WINTER_ARC_AVATARS.filter((a) => a.category === 'fantasy').length },
            { key: 'warrior' as AvatarCategory, label: 'Warriors', count: WINTER_ARC_AVATARS.filter((a) => a.category === 'warrior').length },
          ].map((tab) => {
            const isActive = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-cyan-400 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Avatars Grid Scrollable: flex-1 min-h-0 and generous bottom padding ensures footer never occludes the last row */}
        <div className="p-3.5 sm:p-5 md:p-6 pb-14 sm:pb-16 overflow-y-auto flex-1 min-h-0 scroll-smooth">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-6 gap-3 sm:gap-4 justify-items-stretch">
            {filteredAvatars.map((avatar) => {
              const isSelected = selectedId === avatar.id;

              return (
                <ModalAvatarItem
                  key={avatar.id}
                  avatar={avatar}
                  isSelected={isSelected}
                  onSelect={() => setSelectedId(avatar.id)}
                  onDirectApply={() => handleSave(avatar)}
                  renderTraitIcon={renderTraitIcon}
                />
              );
            })}
          </div>
        </div>

        {/* Modal Footer with active preview and action buttons (Pinned at bottom, always accessible) */}
        <div className="p-3.5 sm:p-4.5 border-t border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/98 shrink-0 z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.6)]">
          {/* Left: Active selection preview */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-cyan-400 shrink-0 bg-slate-900 shadow-[0_0_16px_rgba(34,211,238,0.45)]">
              <img
                src={activeAvatar.imageUrl}
                alt={activeAvatar.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = activeAvatar.fallbackSvg;
                }}
              />
            </div>
            <div className="text-left">
              <div className="text-sm font-black text-white flex items-center gap-2 flex-wrap">
                <span className="text-cyan-300">{activeAvatar.name}</span>
                <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold">
                  {activeAvatar.category.toUpperCase()}
                </span>
                <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded border font-bold bg-slate-900 text-slate-300 border-slate-700">
                  {activeAvatar.rarity}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span className="text-slate-300 font-semibold">{activeAvatar.motivation || activeAvatar.trait}</span>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center justify-end gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-1/2 sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-all cursor-pointer min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={isSaving || !selectedId}
              className="w-1/2 sm:w-auto px-7 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.5)] hover:shadow-[0_0_35px_rgba(34,211,238,0.7)] cursor-pointer min-h-[44px] disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSaving ? 'Updating...' : 'Set Active Avatar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

// Isolated card component with zero overlapping min-w constraints
interface ModalAvatarItemProps {
  avatar: AvatarItem;
  isSelected: boolean;
  onSelect: () => void;
  onDirectApply?: () => void;
  renderTraitIcon: (iconName: AvatarItem['iconName'], colorClass: string) => React.ReactNode;
}

const ModalAvatarItem: React.FC<ModalAvatarItemProps> = ({
  avatar,
  isSelected,
  onSelect,
  onDirectApply,
  renderTraitIcon,
}) => {
  const [hasError, setHasError] = useState(false);

  const categoryLabel =
    avatar.category === 'wild'
      ? 'Wild Beasts'
      : avatar.category === 'fantasy'
      ? 'Mythic'
      : 'Warriors';

  const categoryBadgeColor =
    avatar.category === 'wild'
      ? 'bg-emerald-950/70 text-emerald-400 border-emerald-500/30'
      : avatar.category === 'fantasy'
      ? 'bg-purple-950/70 text-purple-300 border-purple-500/30'
      : 'bg-amber-950/70 text-amber-300 border-amber-500/30';

  const rarityBadgeColor =
    avatar.rarity === 'Mythic'
      ? 'bg-purple-950/80 text-purple-300 border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.25)]'
      : avatar.rarity === 'Legendary'
      ? 'bg-amber-950/80 text-amber-300 border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.25)]'
      : avatar.rarity === 'Epic'
      ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
      : avatar.rarity === 'Rare'
      ? 'bg-blue-950/80 text-blue-300 border-blue-500/40'
      : 'bg-slate-900/80 text-slate-300 border-slate-700/40';

  return (
    <div
      onClick={onSelect}
      className={`group relative flex flex-col items-center justify-between text-center p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer w-full min-w-0 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 ${
        isSelected
          ? 'bg-slate-900/95 border-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.4)] -translate-y-1'
          : 'bg-slate-950/60 hover:bg-slate-900/75 border-slate-800/90 hover:border-cyan-500/40 hover:-translate-y-0.5'
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-label={`Select ${avatar.name} - ${avatar.motivation || avatar.trait}`}
    >
      {/* Category / Archetype Pill & Rarity Badge */}
      <div className="w-full flex items-center justify-between gap-1 mb-2">
        <span
          className={`text-[9px] sm:text-[10px] font-mono-nums uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-md border font-bold ${categoryBadgeColor}`}
        >
          {categoryLabel}
        </span>
        <span
          className={`text-[9px] sm:text-[10px] font-mono-nums uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-md border font-bold ${rarityBadgeColor}`}
        >
          {avatar.rarity}
        </span>
      </div>

      {/* Circular Avatar Portrait Frame (Big, clear, game character icon) */}
      <div className="relative mb-2 flex items-center justify-center shrink-0">
        <div
          className={`w-18 h-18 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-full overflow-hidden p-0.5 transition-all duration-300 ${
            isSelected
              ? 'ring-4 ring-cyan-400 ring-offset-2 ring-offset-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.7)] scale-105'
              : 'border-2 border-cyan-500/25 group-hover:border-cyan-400/60 group-hover:shadow-[0_0_18px_rgba(34,211,238,0.3)]'
          }`}
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 relative">
            <img
              src={hasError ? avatar.fallbackSvg : avatar.imageUrl}
              alt={avatar.name}
              className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
              onError={() => {
                if (!hasError) setHasError(true);
              }}
            />
          </div>
        </div>

        {/* Selected Checkmark Badge */}
        {isSelected && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-cyan-400 border-2 border-slate-950 flex items-center justify-center text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.95)] animate-in zoom-in-75 duration-200">
            <Check className="w-3.5 h-3.5 stroke-[3.5]" />
          </div>
        )}
      </div>

      {/* Full Avatar Name (Horizontally readable, never vertical letters) */}
      <div
        className={`text-xs sm:text-sm md:text-base font-extrabold tracking-tight transition-colors mb-1 w-full break-words whitespace-normal line-clamp-2 min-h-[2.4rem] flex items-center justify-center text-center leading-tight ${
          isSelected ? 'text-cyan-300' : 'text-white group-hover:text-cyan-100'
        }`}
      >
        {avatar.name}
      </div>

      {/* Motivational Trait Badge (Full readable description) */}
      <div
        className={`w-full flex items-center justify-center gap-1.5 px-2 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors border break-normal whitespace-normal line-clamp-2 min-h-[2rem] text-center leading-tight mb-2 ${
          isSelected
            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
            : 'bg-slate-900/90 border-slate-800 text-slate-300 group-hover:border-slate-700 group-hover:text-white'
        }`}
      >
        {renderTraitIcon(avatar.iconName, isSelected ? 'text-cyan-300' : avatar.iconColor)}
        <span>{avatar.motivation || avatar.trait}</span>
      </div>

      {/* Direct Apply Button on the Card: Allows applying directly with 1 click */}
      <div className="w-full mt-1">
        {isSelected ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onDirectApply) onDirectApply();
            }}
            className="w-full py-2 px-2 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(34,211,238,0.6)] hover:shadow-[0_0_20px_rgba(34,211,238,0.8)] transition-all cursor-pointer active:scale-95"
            title={`Set ${avatar.name} as your active avatar`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Set Active</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
              if (onDirectApply) onDirectApply();
            }}
            className="w-full py-1.5 px-2 rounded-lg bg-slate-900/80 hover:bg-cyan-500/20 border border-slate-700/80 hover:border-cyan-400/50 text-[11px] font-bold text-slate-400 hover:text-cyan-300 flex items-center justify-center gap-1 transition-all cursor-pointer"
            title={`Directly set ${avatar.name}`}
          >
            <span>Set Avatar</span>
          </button>
        )}
      </div>
    </div>
  );
};

