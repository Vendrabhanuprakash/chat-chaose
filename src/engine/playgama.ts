// Official Playgama Bridge SDK integration layer.
// Detects window.bridge when running on Playgama or partner platforms.
// Never fakes successful ad callbacks when ads are unavailable.

interface PlaygamaBridge {
  initialize: () => Promise<void>;
  platform?: {
    id?: string;
    sendMessage?: (message: string) => void;
    isShareSupported?: boolean;
    share?: (options: { text?: string; url?: string }) => Promise<void>;
  };
  advertisement?: {
    isInterstitialSupported?: boolean;
    isRewardedSupported?: boolean;
    interstitialState?: string;
    rewardedState?: string;
    on?: (eventName: string, callback: (state: string) => void) => void;
    off?: (eventName: string, callback: (state: string) => void) => void;
    showInterstitial?: () => void;
    showRewarded?: () => void;
  };
  game?: {
    visibilityState?: string;
    on?: (eventName: string, callback: (state: string) => void) => void;
  };
}

declare global {
  interface Window {
    bridge?: PlaygamaBridge;
  }
}

export type RewardResult = 'rewarded' | 'closed' | 'unavailable' | 'failed';
export type InterstitialResult = 'shown' | 'unavailable' | 'failed';

class PlaygamaService {
  private initialized = false;
  private available = false;
  private platformId = 'standalone';

  public async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    try {
      if (typeof window !== 'undefined' && window.bridge) {
        await window.bridge.initialize();
        this.available = true;
        this.platformId = window.bridge.platform?.id ?? 'playgama';
        window.bridge.platform?.sendMessage?.('game_ready');
      }
    } catch {
      this.available = false;
    }
  }

  public isBridgeAvailable(): boolean {
    return this.available && Boolean(window.bridge);
  }

  public getPlatformId(): string {
    return this.platformId;
  }

  public canShowRewarded(): boolean {
    return Boolean(
      this.available && window.bridge?.advertisement?.isRewardedSupported
    );
  }

  public canShowInterstitial(): boolean {
    return Boolean(
      this.available && window.bridge?.advertisement?.isInterstitialSupported
    );
  }

  public showRewardedAd(): Promise<RewardResult> {
    return new Promise((resolve) => {
      const ad = window.bridge?.advertisement;
      if (!this.available || !ad || !ad.isRewardedSupported || !ad.showRewarded) {
        resolve('unavailable');
        return;
      }

      let settled = false;
      let earned = false;

      const finish = (result: RewardResult) => {
        if (settled) return;
        settled = true;
        ad.off?.('rewarded_state_changed', onState);
        window.clearTimeout(timer);
        resolve(result);
      };

      const onState = (state: string) => {
        if (state === 'rewarded') {
          earned = true;
        } else if (state === 'closed') {
          finish(earned ? 'rewarded' : 'closed');
        } else if (state === 'failed') {
          finish('failed');
        }
      };

      const timer = window.setTimeout(() => {
        finish(earned ? 'rewarded' : 'failed');
      }, 45000);

      ad.on?.('rewarded_state_changed', onState);
      try {
        ad.showRewarded();
      } catch {
        finish('failed');
      }
    });
  }

  public showInterstitialAd(): Promise<InterstitialResult> {
    return new Promise((resolve) => {
      const ad = window.bridge?.advertisement;
      if (!this.available || !ad || !ad.isInterstitialSupported || !ad.showInterstitial) {
        resolve('unavailable');
        return;
      }

      let settled = false;
      const finish = (result: InterstitialResult) => {
        if (settled) return;
        settled = true;
        ad.off?.('interstitial_state_changed', onState);
        window.clearTimeout(timer);
        resolve(result);
      };

      const onState = (state: string) => {
        if (state === 'closed') {
          finish('shown');
        } else if (state === 'failed') {
          finish('failed');
        }
      };

      const timer = window.setTimeout(() => finish('failed'), 25000);
      ad.on?.('interstitial_state_changed', onState);
      try {
        ad.showInterstitial();
      } catch {
        finish('failed');
      }
    });
  }

  public async shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
    const sharePayload = `${title}\n${text}`;
    try {
      if (this.available && window.bridge?.platform?.isShareSupported && window.bridge.platform.share) {
        await window.bridge.platform.share({ text: sharePayload, url: window.location.href });
        return 'shared';
      }
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, text: sharePayload });
        return 'shared';
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(sharePayload);
        return 'copied';
      }
    } catch {
      return 'failed';
    }
    return 'failed';
  }
}

export const playgama = new PlaygamaService();
