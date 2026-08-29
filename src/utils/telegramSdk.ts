import WebApp from '@twa-dev/sdk';

declare global {
  interface Window {
    Telegram?: any;
  }
}

/**
 * Helper utility to interface safely with Telegram WebApp SDK (@twa-dev/sdk)
 */
export const TelegramSDK = {
  /**
   * Initializes Telegram Web App environment (expand, ready, theme colors)
   */
  init() {
    try {
      if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
        WebApp.ready();
        WebApp.expand();
        WebApp.enableClosingConfirmation();
      }
    } catch (e) {
      console.warn('Telegram WebApp SDK notice:', e);
    }
  },

  /**
   * Returns current user information if opened inside Telegram
   */
  getUser() {
    try {
      return WebApp.initDataUnsafe?.user || {
        id: 123456,
        first_name: 'Viajero',
        last_name: 'Explorer',
        username: 'purik_traveler',
        language_code: 'es',
      };
    } catch (e) {
      return {
        id: 123456,
        first_name: 'Viajero',
        last_name: 'Explorer',
        username: 'purik_traveler',
        language_code: 'es',
      };
    }
  },

  /**
   * Triggers Telegram native haptic feedback
   */
  hapticNotification(type: 'error' | 'success' | 'warning' = 'success') {
    try {
      WebApp.HapticFeedback?.notificationOccurred(type);
    } catch (e) {
      // Ignored outside Telegram
    }
  },

  hapticSelection() {
    try {
      WebApp.HapticFeedback?.selectionChanged();
    } catch (e) {
      // Ignored outside Telegram
    }
  },

  /**
   * Configures native Telegram MainButton
   */
  setMainButton(text: string, onClick: () => void, isVisible = true) {
    try {
      if (!WebApp.MainButton) return;
      WebApp.MainButton.setText(text);
      WebApp.MainButton.onClick(onClick);
      if (isVisible) {
        WebApp.MainButton.show();
      } else {
        WebApp.MainButton.hide();
      }
    } catch (e) {
      // Ignored outside Telegram
    }
  },

  hideMainButton() {
    try {
      WebApp.MainButton?.hide();
    } catch (e) {
      // Ignored
    }
  },

  /**
   * Checks if Telegram dark mode is active
   */
  isDarkMode(): boolean {
    try {
      return WebApp.colorScheme === 'dark';
    } catch (e) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  },

  /**
   * Gets Telegram native theme params
   */
  getThemeParams() {
    try {
      return WebApp.themeParams || {};
    } catch (e) {
      return {};
    }
  },
};
