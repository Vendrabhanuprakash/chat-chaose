import React from 'react';
import type { Episode, EpisodeProgress } from '../engine/types';
import { LifeHero, LifeJourney, VillageCastPreview } from './LifeHero';

interface WelcomePaneProps {
  unlockedEndingsCount: number;
  completedEpisodesCount: number;
  onStartEpisode: (ep:Episode)=>void;
  onOpenCast:()=>void;
  villageProgress?:EpisodeProgress;
}
export const WelcomePane: React.FC<WelcomePaneProps> = ({onStartEpisode,onOpenCast,villageProgress})=>(
 <div className="life-welcome thin-scroll">
   <div className="life-welcome-inner">
     <LifeHero progress={villageProgress} onOpen={onStartEpisode}/>
     <LifeJourney progress={villageProgress}/>
     <VillageCastPreview onOpen={onOpenCast}/>
   </div>
 </div>
);
