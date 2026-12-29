import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { COVER_IMAGE_URL, GAME_ICON_URL, MAIN_CAST_IDS } from '../data/characters';
import { ALL_EPISODES, CATEGORY_META, getTotalEndingCount } from '../data/episodes';
import { Episode } from '../engine/types';
import { Avatar } from './Avatar';

interface WelcomePaneProps {
  unlockedEndingsCount: number;
  completedEpisodesCount: number;
  onStartEpisode: (ep: Episode) => void;
}

export const WelcomePane: React.FC<WelcomePaneProps> = ({
  unlockedEndingsCount,
  completedEpisodesCount,
  onStartEpisode,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const firstEp = ALL_EPISODES[0];
  const totalEndings = getTotalEndingCount();

  // Pick 3 lively quick-jump stories spanning different moods
  const spotlightIds = ['sc48_popstar_wrong_dm', 'sc21_lab_explosion', 'sc28_secret_screenshot'];
  const spotlights = spotlightIds
    .map((id) => ALL_EPISODES.find((e) => e.id === id))
    .filter((ep): ep is Episode => Boolean(ep));

  return (
    <div className="w-full h-full overflow-y-auto thin-scroll bg-[var(--bg-canvas)] flex flex-col">
      <div className="flex-1 max-w-4xl w-full mx-auto p-6 lg:p-10 flex flex-col justify-center gap-6">
        {/* Hero Cover Card */}
        <div className="relative w-full aspect-[16/9] max-h-[380px] rounded-3xl overflow-hidden bg-[#16343C] shadow-md border border-[var(--border-hairline)]">
          {!imgFailed ? (
            <img
              src={COVER_IMAGE_URL}
              alt="INBOX: Choose Your Chaos illustrated cover"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover" decoding="async"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#C8602D] via-[#8C4332] to-[#1D4E56]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
            <div className="flex items-center gap-2.5 mb-2.5">
              {!iconFailed && (
                <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 ring-1 ring-white/25 bg-[#123842]">
                  <img
                    src={GAME_ICON_URL}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setIconFailed(true)}
                    className="w-full h-full object-cover scale-[1.24]"
                  />
                </div>
              )}
              <span className="text-xs text-white/85">
                {ALL_EPISODES.length} scenarios · {totalEndings} endings · 12 genres
              </span>
            </div>
            <h1
              className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.06] max-w-xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              INBOX: Choose Your Chaos
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-white/85 max-w-lg leading-relaxed">
              Reply to fictional messages, discover surprising outcomes, and return to earlier decisions to explore a different ending.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartEpisode(firstEp)}
                className="min-h-[46px] px-6 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap shrink-0"
              >
                <span>Start your first story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick-Jump Featured Scenarios */}
        {spotlights.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {spotlights.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => onStartEpisode(ep)}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] text-left transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar characterId={ep.primaryCharacter} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {CATEGORY_META[ep.category].shortLabel}
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {ep.title}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {ep.tagline}
                </p>
              </button>
            ))}
          </div>
        )}

        {/* Cast Preview + Progress Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex -space-x-2.5 overflow-hidden">
              {MAIN_CAST_IDS.map((id) => (
                <Avatar
                  key={id}
                  characterId={id}
                  size="sm"
                  className="ring-2 ring-[var(--bg-canvas)] rounded-full"
                />
              ))}
            </div>
            <div className="text-xs text-[var(--text-secondary)] truncate">
              {MAIN_CAST_IDS.length} fictional adults with distinct voices
            </div>
          </div>
          <div className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
            {completedEpisodesCount}/{ALL_EPISODES.length} played · {unlockedEndingsCount}/{totalEndings} endings
          </div>
        </div>
      </div>
    </div>
  );
};
