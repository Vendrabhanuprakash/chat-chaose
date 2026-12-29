import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { buildInitialRelationships } from './data/characters';
import {
  ALL_EPISODES,
  EPISODE_BY_ID,
  getDailyChallenge,
  getTotalEndingCount,
} from './data/episodes';
import { soundEngine } from './engine/audio';
import { haptics } from './engine/haptics';
import {
  createInitialEpisodeProgress,
  getRecommendedEpisodes,
  getTotalCompletedEpisodes,
  getTotalUnlockedEndings,
} from './engine/engine';
import { playgama } from './engine/playgama';
import { clearSave, loadSave, persistSave } from './engine/storage';
import {
  EndingDef,
  Episode,
  EpisodeProgress,
  GameSettings,
  RelationshipStat,
  SaveData,
  ThemeId,
} from './engine/types';
import { ChatView } from './components/ChatView';
import { InboxView, NavTab } from './components/InboxView';
import {
  CastProfilesView,
  EndingsGalleryView,
  SettingsView,
} from './components/SideViews';
import { WelcomePane } from './components/WelcomePane';

export default function App() {
  const initialRelationships = useMemo(() => buildInitialRelationships(), []);
  const [save, setSave] = useState<SaveData>(() => loadSave(initialRelationships));
  const [activeTab, setActiveTab] = useState<NavTab>('inbox');
  const [activeEpisodeId, setActiveEpisodeId] = useState<string | null>(null);
  const [mobileShowPane, setMobileShowPane] = useState(false);

  // Initialize Playgama Bridge SDK and tab visibility pause/resume
  useEffect(() => {
    playgama.init();

    const handleVisibility = () => {
      if (document.hidden) {
        soundEngine.pause();
      } else {
        soundEngine.resume();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Persist save changes safely
  useEffect(() => {
    persistSave(save);
  }, [save]);

  // Apply theme, dark variant, contrast, reduced motion, and text scale to <html>
  useEffect(() => {
    const root = document.documentElement;
    const { theme, highContrast, reducedMotion, textSize } = save.settings;
    const isDark = theme === 'midnight' || theme === 'slate';
    root.classList.toggle('dark', isDark);
    root.classList.toggle('high-contrast', highContrast);
    root.classList.toggle('reduced-motion', reducedMotion);
    root.setAttribute('data-theme', theme);
    root.classList.remove('text-scale-sm', 'text-scale-md', 'text-scale-lg');
    root.classList.add(`text-scale-${textSize}`);
  }, [save.settings]);

  // Sync audio & haptics engine preferences
  useEffect(() => {
    soundEngine.configure(save.settings.sfxEnabled, save.settings.musicEnabled);
    haptics.configure(save.settings.hapticsEnabled);
  }, [save.settings.sfxEnabled, save.settings.musicEnabled, save.settings.hapticsEnabled]);

  const dailyChallenge = useMemo(
    () => getDailyChallenge(save.dailyCompletedDates),
    [save.dailyCompletedDates]
  );

  const totalEndingsCount = useMemo(() => getTotalEndingCount(), []);
  const unlockedEndingsCount = useMemo(() => getTotalUnlockedEndings(save), [save]);
  const completedEpisodesCount = useMemo(() => getTotalCompletedEpisodes(save), [save]);

  const handleSelectEpisode = useCallback((ep: Episode) => {
    soundEngine.unlock();
    soundEngine.play('tap');
    setActiveTab('inbox');
    setActiveEpisodeId(ep.id);
    setMobileShowPane(true);
    setSave((prev) => {
      const existing = prev.episodes[ep.id];
      return {
        ...prev,
        activeEpisodeId: ep.id,
        episodes: existing
          ? prev.episodes
          : { ...prev.episodes, [ep.id]: createInitialEpisodeProgress(ep) },
      };
    });
  }, []);

  const handleChangeTab = useCallback((tab: NavTab) => {
    soundEngine.unlock();
    soundEngine.play('tap');
    setActiveTab(tab);
    if (tab !== 'inbox') {
      setMobileShowPane(true);
    } else {
      setMobileShowPane(false);
    }
  }, []);

  const handleUpdateProgress = useCallback(
    (
      nextProgress: EpisodeProgress,
      nextGlobalFlags?: string[],
      nextRelationships?: Record<string, Record<RelationshipStat, number>>,
      newAchievement?: string | null,
      hintUnlockedKey?: string
    ) => {
      setSave((prev) => {
        const achievements = new Set(prev.unlockedAchievements);
        if (newAchievement) {
          achievements.add(newAchievement);
          if (!prev.unlockedAchievements.includes(newAchievement)) {
            soundEngine.play('achievement');
          }
        }
        const oldProgress = prev.episodes[nextProgress.episodeId];
        const previousChoices = oldProgress?.history.filter((entry) => entry.choiceId).length ?? 0;
        const newChoices = nextProgress.history.filter((entry) => entry.choiceId).length;
        const episodes = { ...prev.episodes, [nextProgress.episodeId]: nextProgress };
        const totalEndings = Object.values(episodes).reduce(
          (sum, e) => sum + e.unlockedEndingIds.length,
          0
        );
        const totalCompleted = Object.values(episodes).filter((e) => e.completedCount > 0).length;
        if (totalCompleted >= 1) achievements.add('first_reply');
        if (totalEndings >= 10) achievements.add('ending_hunter');
        if (totalCompleted >= 25) achievements.add('multiverse_regular');
        if (totalEndings >= 35) achievements.add('ending_collector');
        if (totalCompleted >= 50) achievements.add('completionist');

        const hints = hintUnlockedKey
          ? Array.from(new Set([...prev.hintsUnlockedForNodes, hintUnlockedKey]))
          : prev.hintsUnlockedForNodes;

        return {
          ...prev,
          activeEpisodeId: nextProgress.episodeId,
          episodes,
          globalFlags: nextGlobalFlags ?? prev.globalFlags,
          relationships: nextRelationships ?? prev.relationships,
          unlockedAchievements: Array.from(achievements),
          hintsUnlockedForNodes: hints,
          totalChoicesMade: prev.totalChoicesMade + Math.max(0, newChoices - previousChoices),
        };
      });
    },
    []
  );

  const handleEpisodeFinished = useCallback(
    (ep: Episode, ending: EndingDef) => {
      setSave((prev) => {
        const isDailyMatch =
          ep.id === dailyChallenge.episodeId &&
          (!dailyChallenge.targetEndingId || ending.id === dailyChallenge.targetEndingId);
        const nextDaily = isDailyMatch
          ? Array.from(new Set([...prev.dailyCompletedDates, dailyChallenge.dateKey]))
          : prev.dailyCompletedDates;
        const countSinceAd = prev.episodesCompletedSinceAd + 1;
        return {
          ...prev,
          dailyCompletedDates: nextDaily,
          episodesCompletedSinceAd: countSinceAd,
        };
      });
    },
    [dailyChallenge]
  );

  const handleReplayEpisode = useCallback(() => {
    if (!activeEpisodeId) return;
    const ep = EPISODE_BY_ID[activeEpisodeId];
    if (!ep) return;
    setSave((prev) => {
      const existing = prev.episodes[ep.id];
      const fresh = createInitialEpisodeProgress(ep);
      return {
        ...prev,
        episodes: {
          ...prev.episodes,
          [ep.id]: {
            ...fresh,
            unlockedEndingIds: existing?.unlockedEndingIds ?? [],
            completedCount: existing?.completedCount ?? 0,
            checkpoints: [],
          },
        },
      };
    });
  }, [activeEpisodeId]);

  const handleNextEpisode = useCallback(async () => {
    if (!activeEpisodeId) return;
    // Natural-break interstitial only between completed episodes (never mid-conversation)
    if (save.episodesCompletedSinceAd >= 2 && playgama.canShowInterstitial()) {
      await playgama.showInterstitialAd();
      setSave((prev) => ({ ...prev, episodesCompletedSinceAd: 0 }));
    }
    const idx = ALL_EPISODES.findIndex((e) => e.id === activeEpisodeId);
    const next = ALL_EPISODES[idx + 1] ?? ALL_EPISODES[0];
    handleSelectEpisode(next);
  }, [activeEpisodeId, save.episodesCompletedSinceAd, handleSelectEpisode]);

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    soundEngine.unlock();
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleUnlockTheme = useCallback((themeId: ThemeId) => {
    setSave((prev) => ({
      ...prev,
      unlockedThemes: Array.from(new Set([...prev.unlockedThemes, themeId])),
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = clearSave(initialRelationships);
    setSave(fresh);
    setActiveEpisodeId(null);
    setActiveTab('inbox');
    setMobileShowPane(false);
  }, [initialRelationships]);

  const activeEpisode = activeEpisodeId ? EPISODE_BY_ID[activeEpisodeId] : null;
  const activeProgress = activeEpisode
    ? save.episodes[activeEpisode.id] ?? createInitialEpisodeProgress(activeEpisode)
    : null;
  const hasNextEpisode = activeEpisode
    ? ALL_EPISODES.findIndex((e) => e.id === activeEpisode.id) < ALL_EPISODES.length - 1
    : false;
  const recommendations = useMemo(
    () => (activeEpisode ? getRecommendedEpisodes(ALL_EPISODES, save, activeEpisode, 3) : []),
    [activeEpisode, save]
  );

  return (
    <div
      className="w-full h-dvh overflow-hidden flex bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      onPointerDown={() => soundEngine.unlock()}
    >
      {/* Left Rail: Inbox List (Full width on mobile when viewing inbox, fixed 360px on desktop) */}
      <aside
        className={`w-full lg:w-[370px] xl:w-[390px] shrink-0 h-full ${
          mobileShowPane ? 'hidden lg:block' : 'block'
        }`}
      >
        <InboxView
          save={save}
          activeEpisodeId={activeEpisodeId}
          activeTab={activeTab}
          dailyChallenge={dailyChallenge}
          onSelectEpisode={handleSelectEpisode}
          onChangeTab={handleChangeTab}
          totalEndingsCount={totalEndingsCount}
          unlockedEndingsCount={unlockedEndingsCount}
        />
      </aside>

      {/* Main Stage: Active Conversation / Welcome Cover / Endings / Cast / Settings */}
      <main
        className={`flex-1 min-w-0 h-full ${
          mobileShowPane ? 'block' : 'hidden lg:block'
        }`}
      >
        {activeTab === 'endings' ? (
          <EndingsGalleryView
            save={save}
            onOpenEpisode={(id) => {
              const ep = EPISODE_BY_ID[id];
              if (ep) handleSelectEpisode(ep);
            }}
            onBack={() => {
              setActiveTab('inbox');
              setMobileShowPane(false);
            }}
          />
        ) : activeTab === 'cast' ? (
          <CastProfilesView
            relationships={save.relationships}
            onBack={() => {
              setActiveTab('inbox');
              setMobileShowPane(false);
            }}
          />
        ) : activeTab === 'settings' ? (
          <SettingsView
            settings={save.settings}
            unlockedThemes={save.unlockedThemes}
            completedEpisodes={completedEpisodesCount}
            onUpdateSettings={handleUpdateSettings}
            onUnlockTheme={handleUnlockTheme}
            onResetProgress={handleResetProgress}
            onBack={() => {
              setActiveTab('inbox');
              setMobileShowPane(false);
            }}
          />
        ) : activeEpisode && activeProgress ? (
          <ChatView
            key={activeEpisode.id}
            episode={activeEpisode}
            progress={activeProgress}
            globalFlags={save.globalFlags}
            relationships={save.relationships}
            hintsUnlockedForNodes={save.hintsUnlockedForNodes}
            sfxEnabled={save.settings.sfxEnabled}
            instantMode={save.settings.instantMode}
            hasNextEpisode={hasNextEpisode}
            recommendations={recommendations}
            onUpdateProgress={handleUpdateProgress}
            onToggleSfx={() =>
              handleUpdateSettings({ sfxEnabled: !save.settings.sfxEnabled })
            }
            onToggleInstant={() =>
              handleUpdateSettings({ instantMode: !save.settings.instantMode })
            }
            onBack={() => { setMobileShowPane(false); setActiveEpisodeId(null); }}
            onNextEpisode={handleNextEpisode}
            onOpenEpisode={handleSelectEpisode}
            onReplayEpisode={handleReplayEpisode}
            onEpisodeFinished={handleEpisodeFinished}
          />
        ) : (
          <WelcomePane
            unlockedEndingsCount={unlockedEndingsCount}
            completedEpisodesCount={completedEpisodesCount}
            onStartEpisode={handleSelectEpisode}
          />
        )}
      </main>
    </div>
  );
}
