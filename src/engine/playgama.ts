// Playgama Bridge v2: uses the official SDK, root-level event emitter and storage.
// Standalone/mock sessions never pretend advertisements were delivered.
interface Bridge {
  initialize:()=>Promise<void>;
  on?:(event:string,callback:(value: any)=>void)=>void;
  off?:(event:string,callback:(value: any)=>void)=>void;
  platform?:{id?:string;language?:string;isPaused?:boolean;isAudioEnabled?:boolean;sendMessage?:(message:string)=>Promise<unknown>|void};
  storage?:{get:(key:string,tryParseJson?:boolean)=>Promise<unknown>;set:(key:string,value:unknown)=>Promise<void>};
  advertisement?:{isInterstitialSupported?:boolean;isRewardedSupported?:boolean;showInterstitial?:()=>void;showRewarded?:()=>void};
  social?:{isShareSupported?:boolean;share?:(options:{text?:string;url?:string})=>Promise<unknown>};
}
declare global {interface Window {bridge?:Bridge}}
export type RewardResult='rewarded'|'closed'|'unavailable'|'failed';
export type InterstitialResult='shown'|'unavailable'|'failed';
type BridgeState={paused:boolean;audioEnabled:boolean;adActive:boolean};
const KEY='inbox_chaos_progress_v3';
class PlaygamaService {
  private initPromise:Promise<void>|null=null;
  private available=false;
  private platformId='standalone';
  private state:BridgeState={paused:false,audioEnabled:true,adActive:false};
  private subscribers=new Set<(state:BridgeState)=>void>();
  private saveQueue:Promise<void>=Promise.resolve();
  private update(patch:Partial<BridgeState>) {
    this.state={...this.state,...patch};
    for(const listener of this.subscribers) listener(this.state);
  }
  subscribe(listener:(state:BridgeState)=>void):()=>void {
    this.subscribers.add(listener);listener(this.state);
    return ()=>{this.subscribers.delete(listener);};
  }
  private async loadSdk():Promise<void> {
    if(window.bridge)return;
    await new Promise<void>(resolve=>{
      const script=document.createElement('script');
      let settled=false;
      const done=()=>{if(settled)return;settled=true;window.clearTimeout(timer);resolve();};
      const timer=window.setTimeout(done,3500);
      script.async=true;script.src='https://bridge.playgama.com/v2/stable/playgama-bridge.js';
      script.onload=done;script.onerror=done;document.head.appendChild(script);
    });
  }
  public init():Promise<void> {
    if(this.initPromise)return this.initPromise;
    this.initPromise=(async()=>{
      if(typeof window==='undefined')return;
      try {
        await this.loadSdk();
        const sdk=window.bridge;
        if(!sdk)return;
        let timeout:number|undefined;
        try {await Promise.race([sdk.initialize(),new Promise<never>((_,reject)=>{timeout=window.setTimeout(()=>reject(new Error('SDK timeout')),4500);})]);}
        finally {if(timeout!==undefined)window.clearTimeout(timeout);}
        this.platformId=sdk.platform?.id??'standalone';
        this.available=this.platformId!=='mock'&&this.platformId!=='standalone';
        this.update({paused:sdk.platform?.isPaused===true,audioEnabled:sdk.platform?.isAudioEnabled!==false});
        sdk.on?.('pause_state_changed',(value)=>this.update({paused:typeof value==='boolean'?value:sdk.platform?.isPaused===true}));
        sdk.on?.('audio_state_changed',(value)=>this.update({audioEnabled:typeof value==='boolean'?value:sdk.platform?.isAudioEnabled!==false}));
        await sdk.platform?.sendMessage?.('game_ready');
      }catch{this.available=false;}
    })();
    return this.initPromise;
  }
  isBridgeAvailable():boolean{return this.available&&typeof window!=='undefined'&&!!window.bridge;}
  getPlatformId(){return this.platformId;}
  canShowRewarded(){return this.isBridgeAvailable()&&!this.state.adActive&&!!window.bridge?.advertisement?.isRewardedSupported;}
  canShowInterstitial(){return this.isBridgeAvailable()&&!this.state.adActive&&!!window.bridge?.advertisement?.isInterstitialSupported;}
  async loadProgress():Promise<{ok:boolean;data:unknown}> {
    if(!this.isBridgeAvailable()||!window.bridge?.storage)return {ok:false,data:null};
    try{const data=await Promise.race([window.bridge.storage.get(KEY,true),new Promise<never>((_,reject)=>window.setTimeout(()=>reject(new Error('Storage timeout')),2500))]);return {ok:true,data};}catch{return {ok:false,data:null};}
  }
  saveProgress(data:unknown):Promise<void> {
    if(!this.isBridgeAvailable()||!window.bridge?.storage)return Promise.resolve();
    this.saveQueue=this.saveQueue.catch(()=>{}).then(async()=>{try{await window.bridge?.storage?.set(KEY,JSON.stringify(data));}catch{/* local persistence remains primary fallback */}});
    return this.saveQueue;
  }
  showRewardedAd():Promise<RewardResult> {
    if(!this.canShowRewarded()||!window.bridge?.advertisement?.showRewarded||!window.bridge.on)return Promise.resolve('unavailable');
    const sdk=window.bridge;
    this.update({adActive:true});
    return new Promise(resolve=>{
      let settled=false,earned=false;
      const finish=(result:RewardResult)=>{if(settled)return;settled=true;window.clearTimeout(timer);sdk.off?.('rewarded_state_changed',onState);this.update({adActive:false});resolve(result);};
      const onState=(value:string)=>{if(value==='rewarded')earned=true;else if(value==='closed')finish(earned?'rewarded':'closed');else if(value==='failed')finish('failed');};
      const timer=window.setTimeout(()=>finish(earned?'rewarded':'failed'),45000);
      try{sdk.on?.('rewarded_state_changed',onState);sdk.advertisement?.showRewarded?.();}catch{finish('failed');}
    });
  }
  showInterstitialAd():Promise<InterstitialResult> {
    if(!this.canShowInterstitial()||!window.bridge?.advertisement?.showInterstitial||!window.bridge.on)return Promise.resolve('unavailable');
    const sdk=window.bridge;this.update({adActive:true});
    return new Promise(resolve=>{
      let settled=false;
      const finish=(result:InterstitialResult)=>{if(settled)return;settled=true;window.clearTimeout(timer);sdk.off?.('interstitial_state_changed',onState);this.update({adActive:false});resolve(result);};
      const onState=(value:string)=>{if(value==='closed')finish('shown');else if(value==='failed')finish('failed');};
      const timer=window.setTimeout(()=>finish('failed'),25000);
      try{sdk.on?.('interstitial_state_changed',onState);sdk.advertisement?.showInterstitial?.();}catch{finish('failed');}
    });
  }
  async shareText(title:string,text:string):Promise<'shared'|'copied'|'failed'> {
    try {
      if(this.isBridgeAvailable()&&window.bridge?.social?.isShareSupported&&window.bridge.social.share){await window.bridge.social.share({text:title+'\n'+text,url:window.location.href});return 'shared';}
      if(typeof navigator!=='undefined'&&navigator.share){await navigator.share({title,text});return 'shared';}
      if(typeof navigator!=='undefined'&&navigator.clipboard?.writeText){await navigator.clipboard.writeText(title+'\n'+text);return 'copied';}
    }catch{}
    return 'failed';
  }
}
export const playgama=new PlaygamaService();
