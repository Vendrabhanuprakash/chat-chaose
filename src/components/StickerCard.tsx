import React from 'react';
import { StickerAttachment } from '../engine/types';

const STICKER_STYLES: Record<
  StickerAttachment['id'],
  { bg: string; accent: string; ink: string; glyph: string }
> = {
  screaming_cat: { bg: '#FEF3C7', accent: '#D97706', ink: '#451A03', glyph: '🙀' },
  side_eye: { bg: '#E0E7FF', accent: '#4F46E5', ink: '#1E1B4B', glyph: '👀' },
  trash_fire: { bg: '#FEE2E2', accent: '#DC2626', ink: '#450A0A', glyph: '🔥' },
  chef_kiss: { bg: '#FCE7F3', accent: '#DB2777', ink: '#500724', glyph: '🤌' },
  mic_drop: { bg: '#E2E8F0', accent: '#334155', ink: '#0F172A', glyph: '🎤' },
  tiny_violin: { bg: '#EDE9FE', accent: '#7C3AED', ink: '#2E1065', glyph: '🎻' },
  popcorn: { bg: '#FFEDD5', accent: '#EA580C', ink: '#431407', glyph: '🍿' },
  crown: { bg: '#FEF9C3', accent: '#CA8A04', ink: '#422006', glyph: '👑' },
  sweat_smile: { bg: '#CCFBF1', accent: '#0D9488', ink: '#042F2E', glyph: '😅' },
  ghost_wave: { bg: '#F1F5F9', accent: '#64748B', ink: '#0F172A', glyph: '👻' },
};

export const StickerCard: React.FC<{ sticker: StickerAttachment }> = ({ sticker }) => {
  const palette = STICKER_STYLES[sticker.id] ?? STICKER_STYLES.popcorn;
  return (
    <div
      className="inline-flex flex-col items-center justify-center rounded-2xl px-5 py-3.5 shadow-sm border border-black/8 animate-reaction-pop select-none min-w-[126px]"
      style={{ backgroundColor: palette.bg, color: palette.ink }}
    >
      <span className="text-4xl leading-none" role="img" aria-label={sticker.caption}>
        {palette.glyph}
      </span>
      <span
        className="mt-2 text-[11px] font-bold tracking-wide uppercase"
        style={{ color: palette.accent, fontFamily: 'var(--font-display)' }}
      >
        {sticker.caption}
      </span>
    </div>
  );
};
