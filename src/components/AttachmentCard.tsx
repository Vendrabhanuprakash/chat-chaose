import React, { useEffect, useState } from 'react';
import { Maximize2, Pause, Play, X } from 'lucide-react';
import { ImageAttachment, VoiceAttachment } from '../engine/types';

function renderSceneArtwork(scene: ImageAttachment['scene']) {
  switch (scene) {
    case 'beach_selfie':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <defs>
            <linearGradient id="skyBeach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60B5D1" />
              <stop offset="100%" stopColor="#CDECF2" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#skyBeach)" />
          <circle cx="255" cy="44" r="24" fill="#FDE68A" />
          <rect y="102" width="320" height="36" fill="#2A93A5" />
          <path d="M0 108 Q40 100 80 108 T160 108 T240 108 T320 108" stroke="#A7E8F2" strokeWidth="3" fill="none" />
          <path d="M0 134 Q160 118 320 140 L320 180 L0 180 Z" fill="#F2D3A8" />
          {/* Palm trunk + leaves */}
          <path d="M46 160 Q58 95 76 42" stroke="#6E4B32" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M74 44 Q32 34 18 68" stroke="#2D6A4F" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M74 44 Q112 22 138 50" stroke="#2D6A4F" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M74 44 Q58 10 24 18" stroke="#40916C" strokeWidth="8" fill="none" strokeLinecap="round" />
          {/* Iced coffee cup */}
          <rect x="195" y="102" width="34" height="52" rx="4" fill="#FAF7F2" stroke="#4A3728" strokeWidth="2" />
          <rect x="197" y="114" width="30" height="30" fill="#B07A57" opacity="0.85" />
          <path d="M214 102 L222 82" stroke="#E85D2A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="212" cy="129" r="5" fill="#18181B" opacity="0.18" />
        </svg>
      );

    case 'office_meme':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#F5F3EF" />
          <rect x="14" y="14" width="292" height="152" rx="10" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          {/* Pie chart */}
          <circle cx="105" cy="94" r="46" fill="#E85D2A" />
          <path d="M105 94 L105 48 A46 46 0 0 1 148 112 Z" fill="#1D6F63" />
          <path d="M105 94 L148 112 A46 46 0 0 1 82 134 Z" fill="#EAB308" />
          {/* Ficus silhouette */}
          <rect x="206" y="118" width="34" height="28" rx="4" fill="#B84A39" />
          <path d="M223 118 L223 68" stroke="#5C4033" strokeWidth="6" />
          <circle cx="210" cy="72" r="18" fill="#40916C" />
          <circle cx="236" cy="68" r="19" fill="#2D6A4F" />
          <circle cx="223" cy="52" r="16" fill="#52B788" />
          <text x="160" y="34" textAnchor="middle" fill="#18181B" fontSize="13" fontWeight="700" fontFamily="sans-serif">
            QUARTERLY FICUS AUDIT
          </text>
          <text x="223" y="159" textAnchor="middle" fill="#57534E" fontSize="9" fontWeight="600" fontFamily="sans-serif">
            PROMOTED
          </text>
        </svg>
      );

    case 'birthday_cake':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#2A2024" />
          <circle cx="60" cy="36" r="6" fill="#FDE68A" opacity="0.6" />
          <circle cx="255" cy="48" r="5" fill="#FDE68A" opacity="0.5" />
          <circle cx="145" cy="28" r="4" fill="#FDE68A" opacity="0.4" />
          <ellipse cx="160" cy="146" rx="95" ry="18" fill="#FAF7F2" />
          {/* Stack of pancakes */}
          {[132, 118, 104, 90, 76].map((y, idx) => (
            <ellipse key={idx} cx="160" cy={y} rx={62 - idx * 1.5} ry="12" fill={idx % 2 ? '#D99B58' : '#C98541'} stroke="#8C531E" strokeWidth="1.5" />
          ))}
          {/* Whipped cream */}
          <circle cx="160" cy="70" r="18" fill="#FFFDF9" />
          <circle cx="144" cy="73" r="10" fill="#FFFDF9" />
          <circle cx="176" cy="73" r="10" fill="#FFFDF9" />
          {/* Tilted candle */}
          <rect x="157" y="34" width="6" height="28" rx="2" fill="#E85D2A" transform="rotate(8 160 48)" />
          <ellipse cx="163" cy="29" rx="5" ry="9" fill="#FACC15" />
          <ellipse cx="163" cy="30" rx="2.5" ry="5" fill="#FFFFFF" />
        </svg>
      );

    case 'family_vase':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#E9E2D4" />
          <rect y="118" width="320" height="62" fill="#C9B396" />
          {/* Shattered blue vase pieces */}
          <path d="M105 135 L138 118 L148 148 L112 152 Z" fill="#2A628F" stroke="#193C5A" strokeWidth="1.5" />
          <path d="M156 130 L190 122 L198 149 L160 156 Z" fill="#3B82B6" stroke="#193C5A" strokeWidth="1.5" />
          <path d="M204 142 L226 128 L234 150 Z" fill="#2A628F" stroke="#193C5A" strokeWidth="1.5" />
          <path d="M132 156 L154 149 L146 164 Z" fill="#64A6D6" />
          {/* Muddy paw print clue */}
          <g fill="#7D4F30" opacity="0.72" transform="translate(60, 128) scale(0.8)">
            <ellipse cx="18" cy="22" rx="9" ry="7" />
            <circle cx="8" cy="11" r="4" />
            <circle cx="17" cy="6" r="4" />
            <circle cx="27" cy="10" r="4" />
          </g>
        </svg>
      );

    case 'cafe_latte':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#EFE4D2" />
          <rect y="112" width="320" height="68" fill="#8C6239" />
          <ellipse cx="155" cy="128" rx="68" ry="20" fill="#FAF7F2" />
          <path d="M110 78 H200 L190 126 Q155 138 120 126 Z" fill="#FFFFFF" stroke="#D6C7B2" strokeWidth="2" />
          <path d="M200 88 Q224 88 218 112 Q212 122 192 118" stroke="#FFFFFF" strokeWidth="9" fill="none" />
          <ellipse cx="155" cy="78" rx="45" ry="12" fill="#A66B3F" />
          <path d="M142 78 Q155 68 168 78 Q155 86 142 78 Z" fill="#F6EADF" />
          {/* Bookmark ribbon */}
          <path d="M242 96 L278 106 L254 156 L218 146 Z" fill="#E85D2A" />
          <path d="M234 114 L254 120" stroke="#FFFDF9" strokeWidth="2" />
        </svg>
      );

    case 'rooftop_sunset':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <defs>
            <linearGradient id="sunsetGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B4268" />
              <stop offset="48%" stopColor="#C8604B" />
              <stop offset="100%" stopColor="#F5B971" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#sunsetGrad)" />
          <circle cx="160" cy="112" r="32" fill="#FFE8A3" opacity="0.9" />
          <rect x="0" y="128" width="320" height="52" fill="#1E202C" />
          {[18, 48, 86, 130, 190, 232, 272].map((x, i) => (
            <rect key={i} x={x} y={96 + (i % 3) * 14} width={28 + (i % 2) * 10} height={50} fill="#1E202C" />
          ))}
          <rect x="30" y="150" width="260" height="4" fill="#F59E0B" opacity="0.4" />
        </svg>
      );

    case 'empty_hallway':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#1A1D24" />
          <polygon points="0,0 118,52 118,128 0,180" fill="#2A2D36" />
          <polygon points="320,0 202,52 202,128 320,180" fill="#242730" />
          <polygon points="118,52 202,52 202,128 118,128" fill="#13151A" />
          <polygon points="0,180 118,128 202,128 320,180" fill="#522B29" />
          <ellipse cx="160" cy="30" rx="18" ry="5" fill="#FDE68A" opacity="0.65" />
          <rect x="142" y="68" width="36" height="60" fill="#3B2A28" stroke="#D97706" strokeWidth="1" />
          <text x="160" y="64" textAnchor="middle" fill="#D97706" fontSize="9" fontFamily="monospace">304</text>
          <circle cx="171" cy="99" r="2.2" fill="#FBBF24" />
        </svg>
      );

    case 'lost_lockscreen':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#161920" />
          <rect x="108" y="14" width="104" height="152" rx="14" fill="#232732" stroke="#52525B" strokeWidth="2.5" />
          <text x="160" y="52" textAnchor="middle" fill="#F4F4F5" fontSize="22" fontWeight="600" fontFamily="sans-serif">20:15</text>
          <rect x="120" y="72" width="80" height="28" rx="6" fill="#3F3F46" />
          <rect x="126" y="79" width="44" height="4" rx="2" fill="#E4E4E7" />
          <rect x="126" y="88" width="60" height="3" rx="1.5" fill="#A1A1AA" />
          <rect x="120" y="106" width="80" height="24" rx="6" fill="#E85D2A" opacity="0.88" />
          <rect x="126" y="114" width="52" height="4" rx="2" fill="#FFFFFF" />
          {/* Crack lines */}
          <path d="M114 28 L148 74 L132 108 L174 148" stroke="#FFFFFF" strokeWidth="1.2" fill="none" opacity="0.55" />
        </svg>
      );

    case 'wax_invite':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#1C1A18" />
          <rect x="52" y="34" width="216" height="114" rx="6" fill="#F5EFE4" />
          <path d="M52 34 L160 100 L268 34" stroke="#D4C7B0" strokeWidth="2" fill="none" />
          <circle cx="160" cy="98" r="18" fill="#9E2A2B" />
          <circle cx="160" cy="98" r="13" stroke="#E09F3E" strokeWidth="1.5" fill="none" />
          <text x="160" y="102" textAnchor="middle" fill="#F5EFE4" fontSize="11" fontWeight="700" fontFamily="serif">14</text>
        </svg>
      );

    case 'paystub_chart':
    case 'project_slides':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#FAF8F4" />
          <rect x="20" y="18" width="280" height="144" rx="8" fill="#FFFFFF" stroke="#E5E0D8" strokeWidth="2" />
          {scene === 'paystub_chart' ? (
            <>
              <rect x="46" y="114" width="36" height="28" rx="4" fill="#D6D3D1" />
              <rect x="100" y="96" width="36" height="46" rx="4" fill="#A8A29E" />
              <rect x="154" y="72" width="36" height="70" rx="4" fill="#1D6F63" />
              <rect x="208" y="46" width="36" height="96" rx="4" fill="#E85D2A" />
              <text x="226" y="39" textAnchor="middle" fill="#E85D2A" fontSize="10" fontWeight="700">+24%</text>
            </>
          ) : (
            <>
              <text x="160" y="76" textAnchor="middle" fill="#7C3E5E" fontSize="22" fontWeight="700" fontFamily="sans-serif">
                SLIDE 7: TBD lol
              </text>
              <rect x="96" y="94" width="128" height="26" rx="5" fill="#F5F3EF" stroke="#E85D2A" strokeWidth="1.5" strokeDasharray="5 3" />
              <text x="160" y="111" textAnchor="middle" fill="#E85D2A" fontSize="10" fontWeight="600">insert magic here</text>
            </>
          )}
        </svg>
      );

    case 'tower_map':
    case 'old_chat_photo':
    case 'elevator_mirror':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill="#11161D" />
          <g stroke="#2B3D52" strokeWidth="1" opacity="0.55">
            <line x1="0" y1="45" x2="320" y2="45" />
            <line x1="0" y1="90" x2="320" y2="90" />
            <line x1="0" y1="135" x2="320" y2="135" />
            <line x1="80" y1="0" x2="80" y2="180" />
            <line x1="160" y1="0" x2="160" y2="180" />
            <line x1="240" y1="0" x2="240" y2="180" />
          </g>
          <circle cx="160" cy="90" r="52" stroke="#D97706" strokeWidth="1.5" strokeDasharray="6 5" fill="none" opacity="0.7" />
          <circle cx="160" cy="90" r="24" stroke="#E85D2A" strokeWidth="2" fill="none" />
          <circle cx="160" cy="90" r="6" fill="#F59E0B" />
          <text x="160" y="160" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            {scene === 'tower_map'
              ? 'RELAY-09 // 1 NODE ONLINE'
              : scene === 'old_chat_photo'
              ? 'ARCHIVED THREAD · ACTIVE'
              : 'TIMESTAMP OFFSET +24H'}
          </text>
        </svg>
      );

    case 'rain_window':
    case 'weird_office':
    default:
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full">
          <rect width="320" height="180" fill={scene === 'rain_window' ? '#243442' : '#ECE6DC'} />
          {scene === 'rain_window' ? (
            <>
              <circle cx="95" cy="82" r="24" fill="#F59E0B" opacity="0.3" />
              <circle cx="220" cy="108" r="30" fill="#E85D2A" opacity="0.25" />
              {[40, 82, 128, 172, 218, 266].map((x, i) => (
                <line key={i} x1={x} y1={14 + (i % 3) * 18} x2={x - 10} y2={62 + (i % 3) * 18} stroke="#93C5FD" strokeWidth="2" opacity="0.55" />
              ))}
            </>
          ) : (
            <>
              <rect x="115" y="42" width="90" height="72" rx="10" fill="#7C3E5E" />
              <rect x="135" y="114" width="50" height="10" rx="4" fill="#18181B" />
              <line x1="160" y1="124" x2="160" y2="148" stroke="#18181B" strokeWidth="6" />
              <line x1="132" y1="148" x2="188" y2="148" stroke="#18181B" strokeWidth="5" strokeLinecap="round" />
            </>
          )}
        </svg>
      );
  }
}

export const ImageAttachmentCard: React.FC<{ image: ImageAttachment }> = ({ image }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full max-w-[260px] rounded-xl overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        aria-label={`Open image: ${image.caption}`}
      >
        <div className="aspect-[16/9] w-full bg-black/10 overflow-hidden">
          {renderSceneArtwork(image.scene)}
        </div>
        <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-3.5 h-3.5" />
        </div>
        <div className="px-2.5 py-2 bg-black/65 text-white text-[12px] leading-snug">
          {image.caption}
        </div>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-screen-fade"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <div
            className="relative w-full max-w-xl rounded-2xl overflow-hidden bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/9] w-full">
              {renderSceneArtwork(image.scene)}
            </div>
            <div className="p-4">
              <p className="text-sm text-[var(--text-primary)] font-medium">{image.caption}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const VoiceNoteCard: React.FC<{
  voice: VoiceAttachment;
  isPlayer?: boolean;
}> = ({ voice, isPlayer = false }) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const stepMs = 100;
    const totalMs = Math.max(2500, voice.durationSec * 1000);
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / totalMs) * 100;
        if (next >= 100) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [playing, voice.durationSec]);

  const bars = [28, 52, 74, 42, 86, 60, 95, 48, 70, 38, 82, 54, 66, 36, 58, 40];

  return (
    <div className="min-w-[220px] max-w-[280px] space-y-2">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-transform active:scale-95 ${
            isPlayer
              ? 'bg-white/20 text-white hover:bg-white/30'
              : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
          }`}
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        <div className="flex-1 flex items-center gap-[3px] h-7">
          {bars.map((h, i) => {
            const pct = (i / bars.length) * 100;
            const active = playing ? pct <= progress : false;
            return (
              <span
                key={i}
                className="flex-1 rounded-full transition-opacity"
                style={{
                  height: `${Math.round(h * 0.28)}px`,
                  backgroundColor: isPlayer ? '#FFFFFF' : 'var(--accent)',
                  opacity: active ? 1 : 0.42,
                }}
              />
            );
          })}
        </div>
        <span
          className={`text-[11px] font-mono tabular-nums shrink-0 ${
            isPlayer ? 'text-white/85' : 'text-[var(--text-muted)]'
          }`}
        >
          0:0{Math.min(9, voice.durationSec)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowTranscript((v) => !v)}
          className={`text-[11px] underline underline-offset-2 ${
            isPlayer ? 'text-white/85 hover:text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {showTranscript ? 'Hide transcript' : 'Read transcript'}
        </button>
      </div>
      {showTranscript && (
        <p
          className={`text-[12.5px] leading-snug italic ${
            isPlayer ? 'text-white/95' : 'text-[var(--text-secondary)]'
          }`}
        >
          “{voice.transcript}”
        </p>
      )}
    </div>
  );
};
