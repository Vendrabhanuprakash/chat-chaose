import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { clearSave, loadSave, persistSave, normalizeSave, parseSaveBackup } from './engine/storage';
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
  const [save, setRawSave] = useState<SaveData>(() => loadSave(initialRelationships));
  const startingSave = useRef(save);
  const setSave = useCallback((updater: React.SetStateAction<SaveData>) => {
    setRawSave(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next === prev ? prev : {...next, savedAt: Date.now()};
    });
  }, []);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [cloudReady, setCloudReady] = useState(false);
  const [platformState, setPlatformState] = useState({paused:false,audioEnabled:true,adActive:false});
  const [hidden, setHidden] = useState(() => document.hidden);
  const isPaused = hidden || platformState.paused || platformState.adActive;
  const lastAdAt = useRef(Date.now());
  const nextBusy = useRef(false);
  const [activeTab, setActiveTab] = useState<NavTab>('inbox');
  const [activeEpisodeId, setActiveEpisodeId] = useState<string | null>(null);
  const [mobileShowPane, setMobileShowPane] = useState(false);
  const activeEpisodeRef = useRef(activeEpisodeId);
  activeEpisodeRef.current = activeEpisodeId;

  // Load platform progress once. Never overwrite a local interaction that occurred while loading.
  useEffect(() => {
    let mounted = true;
    const unsubscribe = playgama.subscribe(setPlatformState);
    void playgama.init().then(async () => {
      const result = await playgama.loadProgress();
      if (!mounted || !result.ok) return;
      let value=result.data;
      if(typeof value==='string'){try{value=JSON.parse(value);}catch{value=null;}}
      const remote=value && typeof value==='object' && 'version' in value ? normalizeSave(value,initialRelationships) : null;
      if(remote) setRawSave(prev=>{
        if(prev!==startingSave.current) return prev;
        const localTime=prev.savedAt??0, remoteTime=remote.savedAt??0;
        return remoteTime>localTime || (!Object.keys(prev.episodes).length&&Object.keys(remote.episodes).length>0&&localTime===0) ? remote : prev;
      });
      else if(value!==null && value!==undefined) return; // avoid overwriting an unrecognized remote record
      setCloudReady(true);
    });
    const onVisibility=()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',onVisibility);
    return ()=>{mounted=false;unsubscribe();document.removeEventListener('visibilitychange',onVisibility);};
  }, [initialRelationships]);

  useEffect(() => {
    setStorageAvailable(persistSave(save));
    if (!cloudReady) return;
    const timer=window.setTimeout(()=>{void playgama.saveProgress(save);},700);
    return ()=>window.clearTimeout(timer);
  }, [save,cloudReady]);

  useEffect(() => {
    if(isPaused || !platformState.audioEnabled) soundEngine.pause();
    else soundEngine.resume();
  }, [isPaused,platformState.audioEnabled]);

  const handleExport = useCallback(() => {
    const url=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='inbox-chaos-backup.json';link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  },[save]);
  const handleImport = useCallback((text:string):boolean => {
    const imported=parseSaveBackup(text,initialRelationships);
    if(!imported)return false;
    setSave(imported);setActiveEpisodeId(null);setActiveTab('inbox');setMobileShowPane(false);
    return true;
  },[initialRelationships,setSave]);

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
    soundEngine.configure(save.settings.sfxEnabled && platformState.audioEnabled, save.settings.musicEnabled && platformState.audioEnabled);
    haptics.configure(save.settings.hapticsEnabled && !isPaused);
  }, [save.settings.sfxEnabled, save.settings.musicEnabled, save.settings.hapticsEnabled, platformState.audioEnabled, isPaused]);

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
    if (!activeEpisodeId || nextBusy.current) return;
    nextBusy.current=true;
    const previous=activeEpisodeId;
    try {
      // Natural breaks only, a minimum session interval, never a first-story ad.
      if (save.episodesCompletedSinceAd >= 3 && Date.now()-lastAdAt.current >= 180000 && playgama.canShowInterstitial()) {
        const result=await playgama.showInterstitialAd();
        lastAdAt.current=Date.now();
        if(result==='shown')setSave(prev=>({...prev,episodesCompletedSinceAd:0}));
      }
      if(activeEpisodeRef.current!==previous)return;
      const current=EPISODE_BY_ID[previous];
      const connected=current?.id==='ep54_gallery_switch'?EPISODE_BY_ID.ep56_midnight_relay:undefined;
      const next=connected??getRecommendedEpisodes(ALL_EPISODES,save,current,1)[0]??ALL_EPISODES[0];
      handleSelectEpisode(next);
    } finally{nextBusy.current=false;}
  },[activeEpisodeId,save,handleSelectEpisode,setSave]);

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
  const hasNextEpisode = Boolean(activeEpisode && ALL_EPISODES.length > 1);
  const recommendations = useMemo(
    () => (activeEpisode ? getRecommendedEpisodes(ALL_EPISODES, save, activeEpisode, 3) : []),
    [activeEpisode, save]
  );

  return (
    <div
      className="life-shell w-full h-dvh overflow-hidden flex bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      onPointerDown={() => soundEngine.unlock()}
    >
      {/* Left Rail: Inbox List (Full width on mobile when viewing inbox, fixed 360px on desktop) */}
      <aside
        className={`w-full lg:w-[340px] xl:w-[360px] shrink-0 h-full ${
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
            storageAvailable={storageAvailable}
            cloudReady={cloudReady}
            onExport={handleExport}
            onImport={handleImport}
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
            paused={isPaused}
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
            onOpenCast={()=>handleChangeTab('cast')}
            villageProgress={save.episodes.ep57_village_roots}
          />
        )}
      </main>
    </div>
  );
}
