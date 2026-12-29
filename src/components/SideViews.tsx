import React, { useState } from 'react';
import { Award, Check, Lock, RotateCcw, ArrowLeft } from 'lucide-react';
import { ACHIEVEMENTS, THEME_OPTIONS } from '../data/achievements';
import { CHARACTERS, MAIN_CAST_IDS } from '../data/characters';
import { ALL_EPISODES, CATEGORY_META, getTotalEndingCount } from '../data/episodes';
import { GameSettings, RelationshipStat, SaveData, ThemeId } from '../engine/types';
import { getTotalCompletedEpisodes, getTotalUnlockedEndings } from '../engine/engine';
import { playgama } from '../engine/playgama';
import { Avatar } from './Avatar';
import { VILLAGE_CAST } from './LifeHero';

interface SharedBackProps {
  onBack?: () => void;
}

export const EndingsGalleryView: React.FC<
  { save: SaveData; onOpenEpisode: (id: string) => void } & SharedBackProps
> = ({ save, onOpenEpisode, onBack }) => {
  const totalEndings = getTotalEndingCount();
  const unlockedCount = getTotalUnlockedEndings(save);
  const completedCount = getTotalCompletedEpisodes(save);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-canvas)]">
      <header className="safe-top shrink-0 h-14 px-4 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--bg-surface-muted)] lg:hidden"
            aria-label="Back to inbox"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
          Ending Collection
        </h1>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-8 pb-8">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
                {unlockedCount}/{totalEndings}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">Endings found</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
                {completedCount}/{ALL_EPISODES.length}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">Stories played</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
                {save.unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">Achievements</div>
            </div>
          </div>

          {/* Achievements */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Achievements</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const earned = save.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border border-[var(--border-hairline)] flex items-center gap-3 ${
                      earned ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-surface-muted)]/60 opacity-70'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        earned
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-black/5 dark:bg-white/10 text-[var(--text-muted)]'
                      }`}
                    >
                      {earned ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {ach.secret && !earned ? 'Secret Achievement' : ach.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {ach.secret && !earned ? 'Discover a secret or chaos ending.' : ach.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Per-episode Endings */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">By Episode</h2>
            <div className="space-y-2.5">
              {ALL_EPISODES.map((ep) => {
                const foundIds = save.episodes[ep.id]?.unlockedEndingIds ?? [];
                return (
                  <div
                    key={ep.id}
                    className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenEpisode(ep.id)}
                        className="text-left group"
                      >
                        <div className="text-xs text-[var(--text-muted)]">
                          Episode {ep.number} · {CATEGORY_META[ep.category].label}
                        </div>
                        <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                          {ep.title}
                        </div>
                      </button>
                      <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                        {foundIds.length}/{ep.endings.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {ep.endings.map((ed) => {
                        const found = foundIds.includes(ed.id);
                        return (
                          <div
                            key={ed.id}
                            className={`px-3 py-2 rounded-xl text-xs ${
                              found
                                ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                            }`}
                          >
                            <div className="font-semibold truncate">
                              {found ? ed.title : 'Locked ending'}
                            </div>
                            <div className="text-[11px] capitalize opacity-80">{ed.rarity}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

function describeBond(stats: Record<RelationshipStat, number>): string {
  if (stats.romance >= 52) return 'Strong spark';
  if (stats.trust >= 78 && stats.respect >= 70) return 'Deeply trusts you';
  if (stats.trust < 40 || stats.suspicion >= 55) return 'Guarded around you';
  if (stats.respect >= 75) return 'Impressed by you';
  if (stats.friendship >= 75) return 'Close friend';
  return 'Getting to know you';
}

export const CastProfilesView: React.FC<
  { relationships: Record<string, Record<RelationshipStat, number>> } & SharedBackProps
> = ({ relationships, onBack }) => {
  return (
    <div className="flex flex-col h-full bg-[var(--bg-canvas)]">
      <header className="safe-top shrink-0 h-14 px-4 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--bg-surface-muted)] lg:hidden"
            aria-label="Back to inbox"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
          Fictional Cast
        </h1>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-4 pb-8">
          <p className="text-sm text-[var(--text-secondary)]">
            Meet the fictional people in the village and our standalone stories. Their personalities and memories influence how your conversations unfold.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[...VILLAGE_CAST,...MAIN_CAST_IDS].map((id) => {
              const char = CHARACTERS[id];
              const stats = relationships[id] ?? char.defaultStats;
              return (
                <div
                  key={id}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar characterId={id} size="lg" />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[var(--text-primary)] truncate">
                        {char.name}{char.age ? `, ${char.age}` : ''}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] truncate">{char.role}</p>
                      <p className="text-xs font-medium mt-0.5" style={{ color: char.accentColor }}>
                        {describeBond(stats)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {char.bio}
                  </p>
                  <div className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                    Style: {char.textingStyle}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsView: React.FC<
  {
    settings: GameSettings;
    unlockedThemes: ThemeId[];
    completedEpisodes: number;
    storageAvailable: boolean;
    cloudReady: boolean;
    onExport: () => void;
    onImport: (text:string) => boolean;
    onUpdateSettings: (patch: Partial<GameSettings>) => void;
    onUnlockTheme: (themeId: ThemeId) => void;
    onResetProgress: () => void;
  } & SharedBackProps
> = ({
  settings,
  unlockedThemes,
  completedEpisodes,
  storageAvailable,
  cloudReady,
  onExport,
  onImport,
  onUpdateSettings,
  onUnlockTheme,
  onResetProgress,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [themeMsg, setThemeMsg] = useState<string | null>(null);
  const [backupText,setBackupText]=useState<string|null>(null);
  const [backupMessage,setBackupMessage]=useState('');
  const [themeBusy,setThemeBusy]=useState(false);

  const handleSelectTheme = async (themeId: ThemeId, unlockReq?: number) => {
    const isUnlocked =
      unlockedThemes.includes(themeId) ||
      (unlockReq !== undefined && completedEpisodes >= unlockReq);
    if (isUnlocked) {
      if (!unlockedThemes.includes(themeId)) onUnlockTheme(themeId);
      onUpdateSettings({ theme: themeId });
      setThemeMsg(null);
      return;
    }

    if (themeBusy) return;
    if (playgama.canShowRewarded()) {
      setThemeBusy(true);
      const res = await playgama.showRewardedAd().catch(()=> 'failed');
      setThemeBusy(false);
      if (res === 'rewarded') {
        onUnlockTheme(themeId);
        onUpdateSettings({ theme: themeId });
        setThemeMsg('Theme unlocked.');
      } else {
        setThemeMsg('Ad unavailable right now — play more episodes to unlock free.');
      }
    } else {
      setThemeMsg(`Complete ${unlockReq} episodes to unlock this theme free.`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-canvas)]">
      <header className="safe-top shrink-0 h-14 px-4 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--bg-surface-muted)] lg:hidden"
            aria-label="Back to inbox"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
          Settings
        </h1>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 sm:p-6">
        <div className="max-w-2xl mx-auto space-y-6 pb-8">
          {/* Audio & Pacing */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {[
              {
                key: 'sfxEnabled' as const,
                title: 'Sound effects',
                desc: 'Message chimes, typing ticks, and ending cues.',
              },
              {
                key: 'musicEnabled' as const,
                title: 'Ambient background music',
                desc: 'Soft minimal electric-piano loop while reading.',
              },
              {
                key: 'hapticsEnabled' as const,
                title: 'Vibration feedback',
                desc: 'Gentle tactile taps on supported mobile browsers.',
              },
              {
                key: 'instantMode' as const,
                title: 'Instant messages',
                desc: 'Skip typing animations for fast replay runs.',
              },
              {
                key: 'reducedMotion' as const,
                title: 'Reduced motion',
                desc: 'Turn off message pops and bounce animations.',
              },
              {
                key: 'highContrast' as const,
                title: 'High contrast',
                desc: 'Stronger borders and darker secondary text.',
              },
            ].map((item) => {
              const active = settings[item.key];
              return (
                <div key={item.key} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label={item.title}
                    aria-checked={active}
                    onClick={() => onUpdateSettings({ [item.key]: !active })}
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cc-switch ${
                      active ? 'bg-[var(--accent)]' : 'bg-black/15 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                        active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            {/* Text Size */}
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">Message text size</div>
                <div className="text-xs text-[var(--text-secondary)]">Adjust chat bubble readability.</div>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface-muted)]">
                {(
                  [
                    { id: 'sm', label: 'Small' },
                    { id: 'md', label: 'Medium' },
                    { id: 'lg', label: 'Large' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ textSize: opt.id })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      settings.textSize === opt.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Themes */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Chat Themes</h2>
            {themeMsg && (
              <div className="text-xs text-[var(--accent)] font-medium">{themeMsg}</div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEME_OPTIONS.map((theme) => {
                const isUnlocked =
                  unlockedThemes.includes(theme.id) ||
                  (theme.unlockByAdOrCount !== undefined &&
                    completedEpisodes >= theme.unlockByAdOrCount);
                const isActive = settings.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    disabled={themeBusy}
                    onClick={() => handleSelectTheme(theme.id, theme.unlockByAdOrCount)}
                    className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-full shrink-0 border border-black/10 flex items-center justify-center"
                      style={{ backgroundColor: theme.swatchBg }}
                    >
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: theme.swatchAccent }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {theme.name}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">
                        {isUnlocked
                          ? theme.description
                          : playgama.canShowRewarded() ? `Watch ad or play ${theme.unlockByAdOrCount} episodes` : `Play ${theme.unlockByAdOrCount} episodes`}
                      </div>
                    </div>
                    {isActive ? (
                      <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3">
            <h2 className="text-base font-semibold">Save & restore</h2>
            <p className="text-sm text-[var(--text-secondary)]">{cloudReady ? 'Platform storage is available. Local backup is also supported.' : storageAvailable ? 'Progress is saved on this device. Export a backup to move it to another device.' : 'Browser storage is unavailable. Export a backup before leaving to keep your progress.'}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="cc-settings-action" onClick={onExport}>Export backup</button>
              <label className="cc-settings-action cursor-pointer">Choose backup<input type="file" accept=".json,application/json" className="sr-only" aria-label="Choose backup file" onChange={async(event)=>{const f=event.target.files?.[0];event.currentTarget.value='';if(!f)return;if(f.size>4_000_000){setBackupMessage('Backup is too large.');return;}try{setBackupText(await f.text());setBackupMessage('Backup selected. Replacing your save cannot be undone.');}catch{setBackupMessage('Unable to read the backup.');}}}/></label>
            </div>
            {backupText!==null && <div className="flex flex-wrap gap-2"><button type="button" className="cc-settings-action" onClick={()=>{if(onImport(backupText)){setBackupText(null);setBackupMessage('Backup restored.');}else{setBackupMessage('Invalid backup. Existing progress was kept.');setBackupText(null);}}}>Replace current save</button><button type="button" className="cc-settings-action" onClick={()=>{setBackupText(null);setBackupMessage('Import cancelled.');}}>Cancel</button></div>}
            {backupMessage && <p role="status" className="text-xs text-[var(--text-secondary)]">{backupMessage}</p>}
          </section>
          {/* Reset Save */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Reset saved progress</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Clears all conversations, unlocked endings, and achievements.
              </div>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] px-3 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="min-h-[38px] px-3 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
                >
                  Confirm Reset
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
