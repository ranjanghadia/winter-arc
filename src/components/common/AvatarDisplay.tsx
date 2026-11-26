import React, { useState } from 'react';
import { getAvatarById } from '../../config/avatarConfig';
import { User } from 'lucide-react';

interface AvatarDisplayProps {
  avatarId?: string;
  photoURL?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showAura?: boolean;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-2xl',
  '2xl': 'w-28 h-28 text-3xl',
};

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  avatarId,
  photoURL,
  name,
  size = 'md',
  className = '',
  showAura = true,
}) => {
  const avatar = getAvatarById(avatarId || photoURL);
  const [imgError, setImgError] = useState(false);

  const displaySrc = imgError
    ? avatar.fallbackSvg
    : (avatar.id !== 'custom' ? avatar.imageUrl : (photoURL || avatar.imageUrl));

  return (
    <div
      className={`relative rounded-full shrink-0 overflow-hidden flex items-center justify-center bg-slate-950 select-none ${SIZE_MAP[size]} ${className}`}
      style={{
        boxShadow: showAura ? `0 0 16px ${avatar.auraColor}33` : undefined,
        border: `1.5px solid ${avatar.auraColor}66`,
      }}
    >
      {displaySrc ? (
        <img
          src={displaySrc}
          alt={name || avatar.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => {
            if (!imgError) {
              setImgError(true);
            }
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-cyan-950 text-cyan-300">
          <User className="w-1/2 h-1/2" />
        </div>
      )}
    </div>
  );
};
