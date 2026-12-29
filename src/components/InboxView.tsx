import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  Sparkles,
  BookOpen,
  Users,
  Settings,
  MessageSquare,
  Shuffle,
  FileSearch,
  Play,
  Compass,
} from 'lucide-react';
import { STORY_COLLECTIONS } from '../data/achievements';
import { ALL_EPISODES, CATEGORY_META, CATEGORY_ORDER } from '../data/episodes';
import { CategoryId, CollectionId, DailyChallenge, Episode, SaveData } from '../engine/types';
import { getEpisodeStatusText, getTotalCompletedEpisodes } from '../engine/engine';
import { Avatar, GroupAvatar } from './Avatar';
import { LifeHero, VillageCastPreview } from './LifeHero';

export type NavTab = 'inbox' | 'endings' | 'cast' | 'settings';

interface InboxViewProps {
  save: SaveData;
  activeEpisodeId: string | null;
  activeTab: NavTab;
  dailyChallenge: DailyChallenge;
  onSelectEpisode: (ep: Episode) => void;
  onChangeTab: (tab: NavTab) => void;
  totalEndingsCount: number;
  unlockedEndingsCount: number;
}

export const InboxView: React.FC<InboxViewProps> = ({
  save,
  activeEpisodeId,
  activeTab,
  dailyChallenge,
  onSelectEpisode,
  onChangeTab,
  totalEndingsCount,
  unlockedEndingsCount,
}) => {
  const [category, setCategory] = useState<'all' | CategoryId>('all');
  const [collection, setCollection] = useState<'all' | CollectionId>('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'new' | 'progress' | 'complete'>('all');

  const completedEpisodes = getTotalCompletedEpisodes(save);

  const continueEpisode = useMemo(() => {
    const unfinished = Object.values(save.episodes).filter(p => !p.isFinished && p.history.length > 0).sort((a,b) => b.lastPlayedAt - a.lastPlayedAt);
    return ALL_EPISODES.find(e => e.id === unfinished[0]?.episodeId) ?? null;
  }, [save.activeEpisodeId, save.episodes]);

  const dailyEpisode = ALL_EPISODES.find((e) => e.id === dailyChallenge.episodeId);
  const featuredCase = ALL_EPISODES.find((e) => e.id === 'ep54_gallery_switch');
  const quickPool = ALL_EPISODES.filter(ep => !save.episodes[ep.id] && !ep.isHidden && ep.id!=='ep57_village_roots');
  const starter = quickPool.find(ep => ep.number === 1) ?? quickPool.find(ep => ep.category === 'workplace_comedy' && ep.estimatedMinutes <= 4) ?? quickPool[0];
  const campaign = ALL_EPISODES.find(ep => ep.id === 'ep56_midnight_relay');
  const quickStart = () => {
    const matched = quickPool.filter(ep => category === 'all' || ep.category === category);
    const pool = matched.length ? matched : quickPool.length ? quickPool : ALL_EPISODES.filter(ep => !ep.isHidden && ep.id!=='ep57_village_roots' && (category === 'all' || ep.category === category));
    const ep = pool[Math.floor(Math.random() * pool.length)];
    if (ep) onSelectEpisode(ep);
  };

  const filteredEpisodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_EPISODES.filter((ep) => {
      const prog = save.episodes[ep.id];
      if (ep.isHidden || ep.id==='ep57_village_roots') return false;
      if (status === 'new' && prog) return false;
      if (status === 'progress' && (!prog || prog.isFinished || !prog.history.length)) return false;
      if (status === 'complete' && (!prog || !prog.completedCount)) return false;
      if (collection !== 'all' && ep.collectionId !== collection) return false;
      if (category !== 'all' && ep.category !== category) return false;
      if (!q) return true;
      const catLabel = CATEGORY_META[ep.category]?.label.toLowerCase() ?? '';
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.tagline.toLowerCase().includes(q) ||
        ep.previewText.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [category, collection, query, status, save.episodes]);

  return (
    <div className="life-inbox flex flex-col h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)]">
      {/* Clean Top Bar (Brand Wordmark Only) */}
      <header className="life-top safe-top shrink-0 px-4 flex items-center justify-between gap-4 border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => onChangeTab('inbox')}
          className="text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span className="life-wordmark">INBOX<span>.</span></span><span className="life-wordmark-sub">Interactive life stories</span>
        </button>
        <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums whitespace-nowrap shrink-0">
          {unlockedEndingsCount}/{totalEndingsCount} endings
        </div>
      </header>

      {/* Scrollable Inbox Body */}
      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll">
        <div className="p-3.5 space-y-3">
          <LifeHero compact progress={save.episodes.ep57_village_roots} onOpen={onSelectEpisode} />
          <div className="lg:hidden"><VillageCastPreview onOpen={()=>onChangeTab('cast')}/></div>
          {/* Continue Active Thread */}
          {continueEpisode && continueEpisode.id!=='ep57_village_roots' && (
            <button
              type="button"
              onClick={() => onSelectEpisode(continueEpisode)}
              className="w-full p-3.5 rounded-2xl bg-[var(--accent)] text-white text-left flex items-center gap-3 hover:bg-[var(--accent-hover)] transition-colors shadow-sm"
            >
              {continueEpisode.isGroup ? (
                <GroupAvatar participants={continueEpisode.participants} size="sm" />
              ) : (
                <Avatar characterId={continueEpisode.primaryCharacter} size="sm" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-white/80">
                  Continue conversation
                </div>
                <div className="text-sm font-semibold truncate">
                  {continueEpisode.title}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 shrink-0 opacity-90" />
            </button>
          )}

          {/* Give the player an immediate, meaningful route into a story. */}
          <div className="life-browse-heading"><h2>Other stories</h2><span>Standalone chats</span></div>
          <div className="cc-discover">
            <div className="flex items-start gap-3">
              <div className="cc-discover-icon"><Sparkles className="w-6 h-6" aria-hidden="true" /></div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold leading-tight">A different story every time.</h2>
                <p className="text-xs opacity-85 mt-1">{quickPool.length ? `${quickPool.length} unread conversations.` : 'Your inbox is full of paths to replay.'}</p>
              </div>
            </div>
            {completedEpisodes === 0 && !continueEpisode && starter && <button type="button" className="cc-quick-start" onClick={() => onSelectEpisode(starter)}><Play className="w-4 h-4" /> Start a standalone story <ChevronRight className="w-4 h-4 ml-auto" /></button>}
            <button type="button" className="cc-quick-start cc-surprise" onClick={quickStart}><Shuffle className="w-4 h-4" /> Surprise me <ChevronRight className="w-4 h-4 ml-auto" /></button>
            {campaign && <button type="button" className="cc-featured" onClick={() => onSelectEpisode(campaign)}><Compass className="w-4 h-4 shrink-0" /><span className="flex-1 text-left"><strong>Story arc: The Midnight Relay</strong><small>Return to the gallery. Rebuild the timeline.</small></span><ChevronRight className="w-4 h-4" /></button>}
            {featuredCase && <button type="button" className="cc-featured" onClick={() => onSelectEpisode(featuredCase)}><FileSearch className="w-4 h-4 shrink-0" /><span className="flex-1 text-left"><strong>New case: The Midnight Gallery</strong><small>Inspect clues. Solve the switch.</small></span><ChevronRight className="w-4 h-4" /></button>}
          </div>

          {/* Daily Challenge */}
          {dailyEpisode && !continueEpisode && (
            <button
              type="button"
              onClick={() => onSelectEpisode(dailyEpisode)}
              className="w-full p-3.5 rounded-2xl bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-soft)] text-left flex items-center gap-3 transition-colors border border-[var(--border-hairline)]"
            >
              <div className="w-10 h-10 rounded-full bg-[var(--teal-soft)] text-[var(--teal)] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Daily challenge{dailyChallenge.completed ? ' · Completed' : ''}
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {dailyChallenge.title}
                </div>
                <div className="text-xs text-[var(--text-secondary)] truncate">
                  {dailyChallenge.description}
                </div>
              </div>
            </button>
          )}

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${ALL_EPISODES.length-1} scenarios...`}
              className="w-full h-11 pl-9 pr-3 rounded-xl bg-[var(--bg-surface-muted)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              aria-label="Search scenarios"
            />
          </div>

          <div className="cc-status-filters" role="group" aria-label="Filter by story progress">
            {([['all','All'], ['new','Unread'], ['progress','In progress'], ['complete','Played']] as const).map(([id,label]) =>
              <button key={id} type="button" aria-pressed={status===id} onClick={() => setStatus(id)} className={status===id ? 'cc-filter-active' : ''}>{label}</button>
            )}
          </div>

          {/* Story Collections Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setCollection('all')}
              className={`min-h-[44px] px-2.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                collection === 'all'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              All collections
            </button>
            {STORY_COLLECTIONS.map((col) => {
              const isSelected = collection === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setCollection(col.id)}
                  className={`min-h-[44px] px-2.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <span>{col.title}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive 12-Genre Filter Controls */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === 'all'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({ALL_EPISODES.length-1})
            </button>
            {CATEGORY_ORDER.map((catId) => (
              <button
                key={catId}
                type="button"
                onClick={() => setCategory(catId)}
                className={`min-h-[44px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === catId
                    ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {CATEGORY_META[catId].shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Episode Tap List */}
        <div className="divide-y divide-[var(--border-hairline)]">
          {filteredEpisodes.map((ep) => {
            const prog = save.episodes[ep.id];
            const isSelected = activeTab === 'inbox' && activeEpisodeId === ep.id;
            const statusText = getEpisodeStatusText(prog, ep.endings.length);
            const hasUnread = !prog && ep.unreadCount > 0;
            const isDone = Boolean(prog && prog.completedCount > 0);
            const preview =
              prog && prog.history.length > 0
                ? prog.history[prog.history.length - 1].text
                : ep.previewText;

            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onSelectEpisode(ep)}
                className={`life-inbox-row w-full px-4 py-3 text-left flex items-center gap-3 transition-colors ${
                  isSelected
                    ? 'bg-[var(--accent-soft)]'
                    : 'hover:bg-[var(--bg-surface-muted)]/70'
                }`}
              >
                {ep.isGroup ? (
                  <GroupAvatar participants={ep.participants} size="md" />
                ) : (
                  <Avatar characterId={ep.primaryCharacter} size="md" />
                )}

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
                      {ep.title}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                      {ep.previewTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-[12.5px] truncate ${
                        hasUnread
                          ? 'text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {preview}
                    </p>
                    {hasUnread && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--accent)] text-white text-[11px] font-mono tabular-nums font-semibold flex items-center justify-center shrink-0">
                        {ep.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                    <span>{CATEGORY_META[ep.category].shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isDone ? 'text-[var(--teal)] font-medium' : ''}>
                      {statusText}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ep.estimatedMinutes} min</span>
                  </div>
                </div>
              </button>
            );
          })}
          {filteredEpisodes.length === 0 && (
            <div className="p-8 text-center text-sm text-[var(--text-muted)]">
              No scenarios match your current filter.
            </div>
          )}
        </div>

        <div className="px-4 py-5 text-center text-[11px] text-[var(--text-muted)]">
          All characters & messages are fictional · {completedEpisodes}/{ALL_EPISODES.length} played
        </div>
      </div>

      {/* Bottom Tab Navigation (Natural Thumb Zone) */}
      <nav
        aria-label="Primary sections"
        className="life-nav safe-bottom shrink-0 grid grid-cols-4 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]"
      >
        {(
          [
            { id: 'inbox', label: 'Stories', icon: MessageSquare },
            { id: 'endings', label: 'Endings', icon: BookOpen },
            { id: 'cast', label: 'People', icon: Users },
            { id: 'settings', label: 'Settings', icon: Settings },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.4 : 1.9} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
