// Safe vibration / haptic feedback helper for mobile browsers.
// Silently no-ops on devices or browsers without Vibration API support.

class HapticsService {
  private enabled = true;

  public configure(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  public trigger(pattern: 'tap' | 'incoming' | 'outgoing' | 'choice' | 'ending' | 'achievement' | 'alert'): void {
    if (!this.enabled || !this.isSupported()) return;
    try {
      switch (pattern) {
        case 'tap':
          navigator.vibrate(10);
          break;
        case 'outgoing':
          navigator.vibrate(16);
          break;
        case 'incoming':
          navigator.vibrate([14, 28, 12]);
          break;
        case 'choice':
          navigator.vibrate(22);
          break;
        case 'alert':
          navigator.vibrate([35, 40, 35]);
          break;
        case 'ending':
          navigator.vibrate([24, 32, 40]);
          break;
        case 'achievement':
          navigator.vibrate([20, 30, 20, 30, 50]);
          break;
      }
    } catch {
      // Ignore vibration errors in restricted frames
    }
  }
}

export const haptics = new HapticsService();
