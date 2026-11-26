import React, { useState } from 'react';
import {
  WINTER_ARC_AVATARS,
  AvatarItem,
  AvatarCategory,
} from '../../config/avatarConfig';
import {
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
  ChevronLeft,
  ArrowRight,
  Sparkle,
} from 'lucide-react';

interface AvatarSelectorProps {
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string, avatar: AvatarItem) => void;
  onContinue: () => void;
  onSkip: () => void;
  onBack?: () => void;
  isSubmitting?: boolean;
  stepIndicator?: {
    current: number;
    total: number;
  };
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  selectedAvatarId,
  onSelectAvatar,
  onContinue,
  onSkip,
  onBack,
  isSubmitting = false,
  stepIndicator = { current: 2, total: 3 },
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AvatarCategory>('all');

  const filteredAvatars = selectedCategory === 'all'
    ? WINTER_ARC_AVATARS
    : WINTER_ARC_AVATARS.filter((a) => a.category === selectedCategory);

  // Map icon name to Lucide component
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

  return (
    <div className="w-full max-w-full mx-auto px-2 sm:px-6 lg:px-8 py-4 flex flex-col justify-between min-h-[85vh]">
      {/* Top Header Bar with Independent Action */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-5 border-b border-cyan-500/10 shrink-0 gap-4">
        {/* Left: Back Button & Step Tracker */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              disabled={isSubmitting}
              className="w-10 h-10 rounded-full bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/50 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-50 shrink-0"
              aria-label="Go back to previous step"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div className="text-left">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Select Your <span className="text-cyan-400">Arc Avatar</span>
            </h1>
            <p className="text-xs text-slate-400">
              Choose your motivational animal archetype
            </p>
          </div>
        </div>

        {/* Center: Stepper Dots */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: stepIndicator.total }).map((_, idx) => {
            const stepNum = idx + 1;
            const isActive = stepNum === stepIndicator.current;
            const isPast = stepNum < stepIndicator.current;

            if (isActive) {
              return (
                <div
                  key={stepNum}
                  className="h-2 w-8 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)] transition-all duration-300"
                />
              );
            }
            return (
              <div
                key={stepNum}
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  isPast ? 'bg-cyan-500/50' : 'bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Right: Selected Avatar & Independent Continue Button at Top */}
        <div className="flex items-center justify-end gap-3 w-full md:w-auto">
          {(() => {
            const currentSelected = WINTER_ARC_AVATARS.find((a) => a.id === selectedAvatarId) || WINTER_ARC_AVATARS[0];
            return (
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-cyan-400 shrink-0 bg-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]">
                  <img
                    src={currentSelected.imageUrl}
                    alt={currentSelected.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = currentSelected.fallbackSvg;
                    }}
                  />
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                    <span>{currentSelected.name}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-bold">
                      {currentSelected.rarity}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                    {currentSelected.motivation || currentSelected.trait}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Independent Apply / Continue Button */}
          <button
            type="button"
            onClick={onContinue}
            disabled={isSubmitting}
            className="px-6 sm:px-7 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-300 hover:from-cyan-300 hover:to-cyan-200 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(34,211,238,0.5)] hover:shadow-[0_0_30px_rgba(34,211,238,0.7)] cursor-pointer disabled:opacity-50 min-h-[42px]"
          >
            <span>{isSubmitting ? 'Creating Profile...' : 'Next Step'}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center justify-center gap-2 pt-6 pb-2 overflow-x-auto no-scrollbar shrink-0">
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
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.25)]'
                  : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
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

      {/* Center: Avatar Selection Grid (Responsive, comfortable 6-column desktop, 2-3 column mobile) */}
      <div className="py-6 flex-1 max-h-[62vh] overflow-y-auto px-2 sm:px-4 scroll-smooth">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-6 gap-3.5 sm:gap-4.5 justify-items-stretch">
          {filteredAvatars.map((avatar) => {
            const isSelected = selectedAvatarId === avatar.id;

            return (
              <AvatarCard
                key={avatar.id}
                avatar={avatar}
                isSelected={isSelected}
                onSelect={() => onSelectAvatar(avatar.id, avatar)}
                renderIcon={renderTraitIcon}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="pt-6 border-t border-cyan-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        {/* Active Selection Summary */}
        <div className="flex items-center gap-3">
          {(() => {
            const currentSelected = WINTER_ARC_AVATARS.find((a) => a.id === selectedAvatarId) || WINTER_ARC_AVATARS[0];
            return (
              <>
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-cyan-400 shrink-0 bg-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.4)]">
                  <img
                    src={currentSelected.imageUrl}
                    alt={currentSelected.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = currentSelected.fallbackSvg;
                    }}
                  />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5 flex-wrap">
                    <span>Chosen Archetype:</span>
                    <span className="text-cyan-400">{currentSelected.name}</span>
                    <span className="text-[10px] font-mono-nums px-1.5 py-0.5 rounded border font-bold bg-cyan-950 text-cyan-300 border-cyan-500/30">
                      {currentSelected.rarity}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <span>{currentSelected.motivation || currentSelected.trait}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-cyan-500 font-mono-nums uppercase text-[10px] font-semibold">{currentSelected.category}</span>
                  </div>
                </div>
              </>
            );
          })()}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onSkip}
            disabled={isSubmitting}
            className="w-1/2 sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-sm font-semibold text-slate-300 hover:text-white transition-all cursor-pointer min-h-[48px] shadow-sm disabled:opacity-50"
          >
            Skip for Now
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={isSubmitting}
            className="w-1/2 sm:w-auto px-8 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.45)] hover:shadow-[0_0_35px_rgba(34,211,238,0.65)] active:scale-95 cursor-pointer min-h-[48px] disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Creating Profile...' : 'Next'}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Subcomponent for individual avatar card to handle fallback image state cleanly
interface AvatarCardProps {
  avatar: AvatarItem;
  isSelected: boolean;
  onSelect: () => void;
  renderIcon: (iconName: AvatarItem['iconName'], colorClass: string) => React.ReactNode;
}

const AvatarCard: React.FC<AvatarCardProps> = ({
  avatar,
  isSelected,
  onSelect,
  renderIcon,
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
    <button
      type="button"
      onClick={onSelect}
      className={`group relative flex flex-col items-center justify-between text-center p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer w-full min-w-0 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 ${
        isSelected
          ? 'bg-slate-900/95 border-cyan-400 shadow-[0_0_26px_rgba(34,211,238,0.4)] -translate-y-1'
          : 'bg-slate-950/60 hover:bg-slate-900/75 border-slate-800/90 hover:border-cyan-500/40 hover:-translate-y-0.5'
      }`}
      aria-label={`Select ${avatar.name} - ${avatar.motivation || avatar.trait}`}
    >
      {/* Category / Archetype Pill & Rarity Badge */}
      <div className="w-full flex items-center justify-between gap-1 mb-2">
        <span
          className={`text-[10px] font-mono-nums uppercase tracking-wider px-2 py-0.5 rounded-md border font-bold ${categoryBadgeColor}`}
        >
          {categoryLabel}
        </span>
        <span
          className={`text-[10px] font-mono-nums uppercase tracking-wider px-2 py-0.5 rounded-md border font-bold ${rarityBadgeColor}`}
        >
          {avatar.rarity}
        </span>
      </div>

      {/* Circular Avatar Portrait Frame (Big, clear, game character icon) */}
      <div className="relative mb-2.5 flex items-center justify-center shrink-0">
        <div
          className={`w-20 h-20 sm:w-22 sm:h-22 md:w-24 md:h-24 rounded-full overflow-hidden p-0.5 transition-all duration-300 ${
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

        {/* Selected Checkmark Badge (Cleanly anchored at corner, never covers animal face) */}
        {isSelected && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-cyan-400 border-2 border-slate-950 flex items-center justify-center text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.95)] animate-in zoom-in-75 duration-200">
            <Check className="w-3.5 h-3.5 stroke-[3.5]" />
          </div>
        )}
      </div>

      {/* Full Avatar Name (Prominent, horizontal, never vertical letters) */}
      <div
        className={`text-sm sm:text-base font-extrabold tracking-tight transition-colors mb-1.5 w-full break-words whitespace-normal line-clamp-2 min-h-[2.5rem] flex items-center justify-center text-center leading-tight ${
          isSelected ? 'text-cyan-300' : 'text-white group-hover:text-cyan-100'
        }`}
      >
        {avatar.name}
      </div>

      {/* Motivational Trait Badge (Big, clear, full readable description) */}
      <div
        className={`w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors border break-normal whitespace-normal line-clamp-2 min-h-[2.2rem] text-center leading-tight mb-2 ${
          isSelected
            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
            : 'bg-slate-900/90 border-slate-800 text-slate-300 group-hover:border-slate-700 group-hover:text-white'
        }`}
      >
        {renderIcon(avatar.iconName, isSelected ? 'text-cyan-300' : avatar.iconColor)}
        <span>{avatar.motivation || avatar.trait}</span>
      </div>

      {/* Direct Selection Button on Card */}
      <div className="w-full">
        {isSelected ? (
          <div className="w-full py-1.5 px-2 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(34,211,238,0.5)]">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Active Spirit</span>
          </div>
        ) : (
          <div className="w-full py-1.5 px-2 rounded-lg bg-slate-900/80 border border-slate-700/80 text-[11px] font-bold text-slate-400 group-hover:text-cyan-300 group-hover:border-cyan-400/40 flex items-center justify-center gap-1 transition-all">
            <span>Choose Animal</span>
          </div>
        )}
      </div>
    </button>
  );
};
