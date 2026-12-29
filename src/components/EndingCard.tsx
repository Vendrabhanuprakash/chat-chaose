import React, { useState } from 'react';
import { Award, ArrowRight, RotateCcw, Share2, Check, History } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CATEGORY_META } from '../data/episodes';
import { CheckpointSnapshot, EndingDef, Episode } from '../engine/types';
import { playgama } from '../engine/playgama';
import { Avatar } from './Avatar';

interface EndingCardProps {
  episode: Episode;
  ending: EndingDef;
  unlockedEndingIds: string[];
  checkpoints: CheckpointSnapshot[];
  recommendations: Episode[];
  newlyUnlockedAchievementId?: string | null;
  hasNextEpisode: boolean;
  onReplay: () => void;
  onNextEpisode: () => void;
  onOpenEpisode: (ep: Episode) => void;
  onJumpCheckpoint: (cp: CheckpointSnapshot) => void;
  onBackToInbox: () => void;
}

export const EndingCard: React.FC<EndingCardProps> = ({
  episode,
  ending,
  unlockedEndingIds,
  checkpoints,
  recommendations,
  newlyUnlockedAchievementId,
  hasNextEpisode,
  onReplay,
  onNextEpisode,
  onOpenEpisode,
  onJumpCheckpoint,
  onBackToInbox,
}) => {
  const [shareState, setShareState] = useState<'idle' | 'done' | 'unavailable'>('idle');
  const achievement = newlyUnlockedAchievementId
    ? ACHIEVEMENTS.find((a) => a.id === newlyUnlockedAchievementId)
    : undefined;

  const handleShare = async () => {
    const res = await playgama.shareText(
      `INBOX: Choose Your Chaos — ${episode.title}`,
      `I unlocked "${ending.title}" (${ending.rarity}) in INBOX: Choose Your Chaos (${unlockedEndingIds.length}/${episode.endings.length} endings discovered)!`
    );
    if (res === 'shared' || res === 'copied') {
      setShareState('done');
      window.setTimeout(() => setShareState('idle'), 2200);
    } else { setShareState('unavailable'); }
  };

  return (
    <div className="w-full h-full overflow-y-auto thin-scroll p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-lg animate-screen-fade my-auto space-y-5 pb-6">
        {/* Main Ending Presentation */}
        <div className="life-ending-card rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden shadow-sm">
          {episode.id==='ep57_village_roots'?<div className="life-ending-landscape"><img src="./village/village-hero.webp" alt="The village at golden hour"/><span>Village years · Chapter complete</span></div>:<div className="h-2 w-full" style={{ backgroundColor: ending.accentColor }} /> }
          <div className="p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
            <Avatar
              characterId={ending.speaker}
              size="xl"
              expression={ending.expression}
              showExpressionBadge
            />

            <div className="space-y-1.5">
              <div className="text-xs text-[var(--text-muted)] tracking-normal">
                <span>
                  #{episode.number} · {episode.title}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="capitalize">{ending.rarity} ending</span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                {ending.title}
              </h2>
              <p className="text-sm font-medium" style={{ color: ending.accentColor }}>
                {ending.subtitle}
              </p>
            </div>

            <blockquote className="w-full rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-3 text-sm italic text-[var(--text-primary)]">
              “{ending.quote}”
            </blockquote>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {ending.summary}
            </p>

            {/* Unlocked Achievement */}
            {achievement && (
              <div className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 bg-[var(--accent-soft)] text-left">
                <div className="w-9 h-9 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--accent)]">
                    Achievement unlocked
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {achievement.title}
                  </div>
                </div>
              </div>
            )}

            {/* Endings Discovered Tracker */}
            <div className="w-full pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-left">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Endings discovered</span>
                <span className="font-mono tabular-nums">
                  {unlockedEndingIds.length}/{episode.endings.length}
                </span>
              </div>
              <div className="cc-ending-progress" role="progressbar" aria-label="Endings discovered" aria-valuemin={0} aria-valuemax={episode.endings.length} aria-valuenow={unlockedEndingIds.length}><div style={{width:`${Math.min(100,100*unlockedEndingIds.length/episode.endings.length)}%`,background:ending.accentColor}} /></div>
              <div className="grid grid-cols-1 gap-1.5">
                {episode.endings.map((ed) => {
                  const found = unlockedEndingIds.includes(ed.id);
                  const isCurrent = ed.id === ending.id;
                  return (
                    <div
                      key={ed.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                        isCurrent
                          ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="truncate">
                        {found ? ed.title : 'Undiscovered ending'}
                      </span>
                      <span className="capitalize shrink-0 ml-2 text-[var(--text-muted)]">
                        {found ? (isCurrent ? 'Just unlocked' : 'Unlocked') : ed.rarity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="w-full pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {hasNextEpisode && (
                <button
                  type="button"
                  onClick={onNextEpisode}
                  className="min-h-[46px] px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{episode.id==='ep54_gallery_switch'?'Continue story arc':episode.id==='ep57_village_roots'?'More standalone stories':'Next Story'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onReplay}
                className={`min-h-[46px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] hover:opacity-90 text-[var(--text-primary)] text-sm font-semibold flex items-center justify-center gap-2 transition-opacity whitespace-nowrap ${
                  !hasNextEpisode ? 'sm:col-span-2' : ''
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Story</span>
              </button>
            </div>

            <div className="w-full flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onBackToInbox}
                className="min-h-[40px] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Back to Inbox
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[40px] flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:opacity-80 transition-opacity"
              >
                {shareState === 'done' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Shared / Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{shareState === 'unavailable' ? 'Sharing unavailable · retry' : 'Share Ending'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Recommended Next Scenarios */}
        {recommendations.length > 0 && (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Recommended for you
            </div>
            <div className="space-y-2">
              {recommendations.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onOpenEpisode(rec)}
                  className="w-full p-2.5 rounded-xl bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-soft)] flex items-center gap-3 text-left transition-colors"
                >
                  <Avatar characterId={rec.primaryCharacter} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {rec.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {CATEGORY_META[rec.category].shortLabel} · {rec.endings.length} endings
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Jump Back to Decision Checkpoints */}
        {checkpoints.length > 0 && (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <History className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Revisit a major decision</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {checkpoints.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => onJumpCheckpoint(cp)}
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-soft)] text-left text-xs font-medium text-[var(--text-primary)] flex items-center justify-between transition-colors"
                >
                  <span className="truncate">{cp.label}</span>
                  <span className="text-[var(--accent)] shrink-0 ml-2">Jump back</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
