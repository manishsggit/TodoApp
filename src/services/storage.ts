import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage Service
 * 
 * NOTE: Auth token and user data are now handled by Redux Persist.
 * This service now only handles FCM tokens and other non-Redux data.
 * 
 * Redux Persist automatically syncs Redux state with AsyncStorage,
 * so we don't need manual save/load operations for auth data.
 */

const STORAGE_KEYS = {
  FCM_TOKEN: '@fcm_token',
};

class StorageService {
  /**
   * Save FCM token
   */
  async saveFCMToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, token);
    } catch (error) {
      console.error('Error saving FCM token:', error);
      throw error;
    }
  }

  /**
   * Get FCM token
   */
  async getFCMToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.FCM_TOKEN);
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  /**
   * Clear FCM token
   */
  async clearFCMToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.FCM_TOKEN);
    } catch (error) {
      console.error('Error clearing FCM token:', error);
      throw error;
    }
  }
}

export default new StorageService();

