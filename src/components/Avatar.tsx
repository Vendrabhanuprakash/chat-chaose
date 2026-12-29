import React, { useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { Expression } from '../engine/types';

interface AvatarProps {
  characterId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  expression?: Expression;
  showExpressionBadge?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
};

const EXPRESSION_BADGE: Partial<Record<Expression, string>> = {
  happy: '😊',
  shocked: '😲',
  confused: '🤨',
  disappointed: '😔',
  angry: '😠',
  smirk: '😏',
  worried: '😰',
  embarrassed: '😳',
  amused: '😂',
};

const EXPRESSION_RING: Partial<Record<Expression, string>> = {
  angry: 'ring-2 ring-red-500/70',
  shocked: 'ring-2 ring-amber-500/80',
  embarrassed: 'ring-2 ring-rose-400/80',
  happy: 'ring-2 ring-emerald-500/60',
  amused: 'ring-2 ring-orange-400/70',
  worried: 'ring-2 ring-sky-500/60',
};

function renderCustomSvgPortrait(id: string, expression: Expression = 'neutral') {
  const isHappy = expression === 'happy' || expression === 'smirk';
  const isShocked = expression === 'shocked';
  const isAngry = expression === 'angry';
  const isWorried = expression === 'worried' || expression === 'disappointed';

  // Mouth path adapts to expression
  const mouth = isShocked ? (
    <ellipse cx="50" cy="64" rx="4.5" ry="5.5" fill="#4A251D" />
  ) : isAngry ? (
    <path d="M41 64 Q50 58 59 64" stroke="#4A251D" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  ) : isWorried ? (
    <path d="M42 65 Q50 61 58 65" stroke="#4A251D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  ) : expression === 'smirk' ? (
    <path d="M42 62 Q51 66 60 59" stroke="#4A251D" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  ) : isHappy ? (
    <path d="M40 60 Q50 69 60 60" stroke="#4A251D" strokeWidth="2.8" fill="none" strokeLinecap="round" />
  ) : (
    <path d="M43 62 Q50 64 57 62" stroke="#4A251D" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  );

  // Eyebrows adapt to expression
  const brows = isAngry ? (
    <>
      <path d="M34 45 L44 48" stroke="#2D221E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M66 45 L56 48" stroke="#2D221E" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ) : isShocked ? (
    <>
      <path d="M34 42 Q39 38 44 42" stroke="#2D221E" strokeWidth="2.3" fill="none" strokeLinecap="round" />
      <path d="M56 42 Q61 38 66 42" stroke="#2D221E" strokeWidth="2.3" fill="none" strokeLinecap="round" />
    </>
  ) : isWorried ? (
    <>
      <path d="M34 46 L44 43" stroke="#2D221E" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M66 46 L56 43" stroke="#2D221E" strokeWidth="2.3" strokeLinecap="round" />
    </>
  ) : (
    <>
      <path d="M35 45 Q40 43 44 45" stroke="#2D221E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M56 45 Q60 43 65 45" stroke="#2D221E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  );

  switch (id) {
    case 'zoe':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#F5DFD6" />
          {/* Back curly ponytail / volume */}
          <circle cx="28" cy="40" r="16" fill="#2E1C18" />
          <circle cx="72" cy="42" r="14" fill="#2E1C18" />
          <path d="M24 98 C24 76 34 72 50 72 C66 72 76 76 76 98 Z" fill="#B84A39" />
          <path d="M41 72 L50 84 L59 72 Z" fill="#F5F3EF" />
          <rect x="44" y="64" width="12" height="12" rx="4" fill="#C98A68" />
          {/* Face */}
          <ellipse cx="50" cy="50" rx="18" ry="20" fill="#D59572" />
          {/* Hair top */}
          <path d="M30 46 C30 25 70 25 70 46 C64 36 42 32 30 46 Z" fill="#2E1C18" />
          {/* Camera strap hint */}
          <path d="M31 76 L39 98" stroke="#18181B" strokeWidth="3.5" />
          <path d="M69 76 L61 98" stroke="#18181B" strokeWidth="3.5" />
          {/* Eyes & cheeks */}
          <circle cx="40" cy="51" r="2.7" fill="#1F1614" />
          <circle cx="60" cy="51" r="2.7" fill="#1F1614" />
          <circle cx="40.8" cy="50" r="0.8" fill="#FFFFFF" />
          <circle cx="60.8" cy="50" r="0.8" fill="#FFFFFF" />
          <ellipse cx="35" cy="57" rx="3.2" ry="1.8" fill="#C96455" opacity="0.4" />
          <ellipse cx="65" cy="57" rx="3.2" ry="1.8" fill="#C96455" opacity="0.4" />
          {brows}
          {mouth}
          {/* Gold hoop earrings */}
          <circle cx="31" cy="56" r="2.8" stroke="#EAB308" strokeWidth="1.5" fill="none" />
          <circle cx="69" cy="56" r="2.8" stroke="#EAB308" strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'adrian':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#DCE0EC" />
          {/* Turtleneck & coat */}
          <path d="M22 98 C24 75 36 72 50 72 C64 72 76 75 78 98 Z" fill="#3B4362" />
          <path d="M40 72 L50 86 L60 72 Z" fill="#2A3046" />
          <rect x="44" y="64" width="12" height="12" rx="4" fill="#E3B698" />
          {/* Face */}
          <ellipse cx="50" cy="50" rx="17.5" ry="20.5" fill="#EAC1A4" />
          {/* Neat swept hair */}
          <path d="M32 47 C29 24 68 20 69 44 C64 33 45 31 32 47 Z" fill="#3D312B" />
          <path d="M33 42 C32 34 38 30 45 31 C40 34 37 40 35 48 Z" fill="#3D312B" />
          <circle cx="40" cy="51" r="2.5" fill="#231F1E" />
          <circle cx="60" cy="51" r="2.5" fill="#231F1E" />
          <circle cx="40.8" cy="50.2" r="0.7" fill="#FFFFFF" />
          <circle cx="60.8" cy="50.2" r="0.7" fill="#FFFFFF" />
          {brows}
          {mouth}
          {/* Subtle scarf */}
          <path d="M35 74 Q50 81 65 74 L63 83 Q50 89 37 83 Z" fill="#6D7A9C" />
        </svg>
      );

    case 'elena':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#EBDDE6" />
          {/* Hair behind shoulders */}
          <path d="M27 42 C24 65 26 78 33 88 L67 88 C74 78 76 65 73 42 Z" fill="#1F191C" />
          {/* Sharp blazer */}
          <path d="M22 98 C24 75 35 72 50 72 C65 72 76 75 78 98 Z" fill="#7C3E5E" />
          <path d="M41 72 L50 92 L59 72 Z" fill="#F5F3EF" />
          <rect x="44" y="64" width="12" height="11" rx="4" fill="#DCB095" />
          {/* Face */}
          <ellipse cx="50" cy="49" rx="17" ry="19.5" fill="#E6BCA1" />
          {/* Side-parted sleek hair */}
          <path d="M31 45 C32 23 69 24 69 45 C62 32 49 30 31 45 Z" fill="#1F191C" />
          <path d="M30 43 C36 33 52 27 65 32" stroke="#3F3238" strokeWidth="1.5" fill="none" />
          <circle cx="40.5" cy="50.5" r="2.5" fill="#1D1619" />
          <circle cx="59.5" cy="50.5" r="2.5" fill="#1D1619" />
          <circle cx="41.3" cy="49.7" r="0.7" fill="#FFFFFF" />
          <circle cx="60.3" cy="49.7" r="0.7" fill="#FFFFFF" />
          {brows}
          {mouth}
          {/* Subtle pearl earring */}
          <circle cx="32.5" cy="55" r="2" fill="#FFFDF9" />
          <circle cx="67.5" cy="55" r="2" fill="#FFFDF9" />
        </svg>
      );

    case 'mom':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#F3E5D0" />
          <circle cx="50" cy="40" r="22" fill="#7D6255" />
          <path d="M22 98 C25 76 36 72 50 72 C64 72 75 76 78 98 Z" fill="#9A6330" />
          <rect x="44" y="64" width="12" height="11" rx="4" fill="#E0B697" />
          <ellipse cx="50" cy="51" rx="17.5" ry="19" fill="#EBC5A9" />
          <path d="M32 45 C34 26 66 26 68 45 C62 35 38 35 32 45 Z" fill="#8C7163" />
          <circle cx="41" cy="52" r="2.3" fill="#2A1F1B" />
          <circle cx="59" cy="52" r="2.3" fill="#2A1F1B" />
          {brows}
          {mouth}
          {/* Glasses */}
          <circle cx="41" cy="52" r="6" stroke="#5A3921" strokeWidth="1.5" fill="none" />
          <circle cx="59" cy="52" r="6" stroke="#5A3921" strokeWidth="1.5" fill="none" />
          <line x1="47" y1="52" x2="53" y2="52" stroke="#5A3921" strokeWidth="1.5" />
        </svg>
      );

    case 'uncle':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#E2E4DC" />
          <path d="M21 98 C24 76 36 72 50 72 C64 72 76 76 79 98 Z" fill="#5C6450" />
          <rect x="44" y="64" width="12" height="11" rx="4" fill="#DBA98B" />
          <ellipse cx="50" cy="50" rx="18" ry="20" fill="#E5B79C" />
          {/* Hat / cap */}
          <path d="M29 41 C30 22 70 22 71 41 Z" fill="#464E3D" />
          <path d="M26 41 H76 Q78 44 74 45 H26 Z" fill="#353B2E" />
          <circle cx="41" cy="52" r="2.3" fill="#211C19" />
          <circle cx="59" cy="52" r="2.3" fill="#211C19" />
          {/* Mustache */}
          <path d="M39 60 Q45 56 50 59 Q55 56 61 60" stroke="#6E655E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {brows}
          {mouth}
        </svg>
      );

    case 'tessa':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#F2DBE4" />
          <path d="M24 98 C25 75 36 72 50 72 C64 72 75 75 76 98 Z" fill="#9B3D60" />
          <rect x="44" y="64" width="12" height="11" rx="4" fill="#E6B99E" />
          <path d="M30 40 C26 62 28 74 34 84 L66 84 C72 74 74 62 70 40 Z" fill="#3B2320" />
          <ellipse cx="50" cy="50" rx="17" ry="19.5" fill="#EAC1A6" />
          <path d="M31 46 C31 24 69 24 69 46 C62 34 40 32 31 46 Z" fill="#3B2320" />
          <circle cx="40.5" cy="51" r="2.4" fill="#211615" />
          <circle cx="59.5" cy="51" r="2.4" fill="#211615" />
          {brows}
          {mouth}
          <circle cx="32" cy="55" r="2" fill="#F59E0B" />
          <circle cx="68" cy="55" r="2" fill="#F59E0B" />
        </svg>
      );

    case 'prof_chen':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#DCE2EC" />
          <path d="M21 98 C24 75 36 72 50 72 C64 72 76 75 79 98 Z" fill="#364A6B" />
          <path d="M42 72 L50 86 L58 72 Z" fill="#F5F3EF" />
          <rect x="44" y="64" width="12" height="11" rx="4" fill="#DFBA9B" />
          <ellipse cx="50" cy="50" rx="17.5" ry="19.5" fill="#E8C6A8" />
          <path d="M32 45 C32 23 68 23 68 45 C62 34 40 33 32 45 Z" fill="#2D2D32" />
          <circle cx="40.5" cy="51" r="2.3" fill="#1D1D20" />
          <circle cx="59.5" cy="51" r="2.3" fill="#1D1D20" />
          <rect x="34" y="47" width="13" height="8" rx="2" stroke="#1E293B" strokeWidth="1.6" fill="none" />
          <rect x="53" y="47" width="13" height="8" rx="2" stroke="#1E293B" strokeWidth="1.6" fill="none" />
          <line x1="47" y1="51" x2="53" y2="51" stroke="#1E293B" strokeWidth="1.6" />
          {brows}
          {mouth}
        </svg>
      );

    case 'ghost_signal':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#182028" />
          <circle cx="50" cy="50" r="32" stroke="#D97706" strokeWidth="2" strokeDasharray="6 4" fill="none" opacity="0.55" />
          <circle cx="50" cy="50" r="20" stroke="#D97706" strokeWidth="2.5" fill="none" opacity="0.85" />
          <circle cx="50" cy="50" r="6" fill="#F59E0B" />
          <path d="M32 68 L50 50 L68 68" stroke="#F59E0B" strokeWidth="2" fill="none" opacity="0.65" />
        </svg>
      );

    case 'unknown':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect width="100" height="100" fill="#232327" />
          <circle cx="50" cy="40" r="15" fill="#3F3F46" />
          <path d="M24 90 C26 68 38 62 50 62 C62 62 74 68 76 90 Z" fill="#3F3F46" />
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#E85D2A"
            fontSize="36"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            ?
          </text>
        </svg>
      );
  }
}

export const Avatar: React.FC<AvatarProps> = ({
  characterId,
  size = 'md',
  expression = 'neutral',
  showExpressionBadge = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const char = CHARACTERS[characterId] ?? CHARACTERS.unknown;
  const sizeClass = SIZE_CLASSES[size];
  const badge = showExpressionBadge ? EXPRESSION_BADGE[expression] : undefined;
  const ringClass = showExpressionBadge && EXPRESSION_RING[expression]
    ? EXPRESSION_RING[expression]!
    : 'ring-1 ring-black/10 dark:ring-white/15';
  const zoomClass =
    characterId === 'victor' || characterId === 'adrian' || characterId === 'elena'
      ? 'scale-[1.15]'
      : 'scale-[1.03]';

  return (
    <div className={`relative shrink-0 ${sizeClass} ${className}`}>
      <div
        className={`w-full h-full rounded-full overflow-hidden ${ringClass} flex items-center justify-center transition-all duration-200`}
        style={{ backgroundColor: char.bgColor }}
      >
        {char.avatarType === 'image' && char.avatarUrl && !imgFailed ? (
          <img
            src={char.avatarUrl}
            alt={char.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover ${zoomClass}`}
          />
        ) : (
          renderCustomSvgPortrait(characterId, expression)
        )}
      </div>
      {badge && (
        <span
          aria-label={`Expression: ${expression}`}
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[var(--bg-surface)] shadow-sm ring-1 ring-black/10 dark:ring-white/15 flex items-center justify-center text-[11px] leading-none animate-reaction-pop"
        >
          {badge}
        </span>
      )}
    </div>
  );
};

export const GroupAvatar: React.FC<{
  participants: string[];
  size?: 'sm' | 'md' | 'lg';
}> = ({ participants, size = 'md' }) => {
  const ids = participants.slice(0, 3);
  const outerSize = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <div className={`relative shrink-0 ${outerSize}`}>
      <div className="absolute top-0 left-0 w-[64%] h-[64%]">
        <Avatar characterId={ids[0] ?? 'maya'} size="sm" className="!w-full !h-full ring-2 ring-[var(--bg-surface)] rounded-full" />
      </div>
      <div className="absolute bottom-0 right-0 w-[64%] h-[64%]">
        <Avatar characterId={ids[1] ?? 'alex'} size="sm" className="!w-full !h-full ring-2 ring-[var(--bg-surface)] rounded-full" />
      </div>
      {ids[2] && (
        <div className="absolute top-0 right-0 w-[40%] h-[40%]">
          <Avatar characterId={ids[2]} size="xs" className="!w-full !h-full ring-2 ring-[var(--bg-surface)] rounded-full" />
        </div>
      )}
    </div>
  );
};
