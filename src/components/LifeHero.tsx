import React from 'react';
import { ArrowUpRight, ArrowRight, BookOpen } from 'lucide-react';
import { VILLAGE_EPISODE } from '../data/episodes/village';
import type { Episode, EpisodeProgress } from '../engine/types';
import { Avatar } from './Avatar';

export const VILLAGE_CAST = ['v_tara','v_yusuf','v_kiran','v_lakshmi','v_meera','v_ramesh','v_ammaji','v_savitri'];
export const VILLAGE_CHAPTERS = ['A village childhood','The science fair','The great storm','The festival of lights'];
export function getVillageChapter(progress?: EpisodeProgress) {
  const last=progress?.history.filter(e=>e.speaker==='system'&&e.text.startsWith('Chapter ')).at(-1);
  const n=last ? Number(last.text.match(/^Chapter (\d)/)?.[1]) : 1;
  return Number.isFinite(n)?Math.min(4,Math.max(1,n)):1;
}
export function LifeHero({progress,onOpen,compact=false}:{progress?:EpisodeProgress;onOpen:(ep:Episode)=>void;compact?:boolean}) {
  const chapter=getVillageChapter(progress);
  const started=!!progress?.history.length;
  const label=progress?.isFinished?'Revisit your village life':started?'Continue your life':'Begin your life';
  return <section className={compact?'life-hero life-hero--compact':'life-hero'} aria-label="Life story">
    <img className="life-hero-image" src="./village/village-hero.webp" alt="A sunlit village school beneath a banyan tree" fetchPriority="high"/>
    <div className="life-hero-shade"/>
    <div className="life-hero-content">
      <div className="life-hero-meta"><BookOpen size={15}/> Life story · Village years</div>
      <h1>Where it all{' '}<br/>began.</h1>
      <p>Every small choice shapes the life you will live.</p>
      <div className="life-hero-detail">{started&&!progress?.isFinished?'Chapter '+chapter+' of 4 · '+VILLAGE_CHAPTERS[chapter-1]:'Age 11–16 · Four connected chapters'}</div>
      <button className="life-main-action" type="button" onClick={()=>onOpen(VILLAGE_EPISODE)}>{label}<ArrowRight size={18}/></button>
    </div>
  </section>;
}
export function LifeJourney({progress}:{progress?:EpisodeProgress}) {
  const chapter=getVillageChapter(progress);
  return <div className="life-journey">
    <div className="life-journey-heading"><h2>Your journey</h2><span>Village years</span></div>
    <div className="life-chapter-list">{VILLAGE_CHAPTERS.map((title,i)=><div key={title} className={'life-chapter-step '+(i+1===chapter?'life-step-current':'')}><span>{progress?.isFinished||i+1<chapter?'✓':i+1}</span><div><strong>{title}</strong><small>Age {[11,13,15,16][i]}</small></div></div>)}</div>
  </div>;
}
export function VillageCastPreview({onOpen}:{onOpen:()=>void}) {
  return <div className="life-cast-preview"><div className="life-journey-heading"><h2>People in your life</h2><button type="button" className="life-text-link" onClick={onOpen}>Meet them <ArrowUpRight size={15}/></button></div>
    <div className="life-portraits">{VILLAGE_CAST.map((id,i)=><div key={id} className="life-portrait"><Avatar characterId={id} size="lg"/><span>{['Tara','Yusuf','Kiran','Teacher','Mom','Dad','Grandma','Savitri'][i]}</span></div>)}</div>
  </div>;
}
