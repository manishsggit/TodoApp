import {Alert} from 'react-native';
import storageService from './storage';

// Lazy load Firebase modules to prevent crashes if Firebase isn't configured
let messaging: any = null;
let getApp: any = null;
let firebaseAvailable = false;

// Try to load Firebase modules, but don't crash if they're not available
// This is wrapped in a function to prevent immediate execution
const loadFirebaseModules = () => {
  if (firebaseAvailable) return; // Already loaded
  
  try {
    const firebaseApp = require('@react-native-firebase/app');
    const firebaseMessaging = require('@react-native-firebase/messaging');
    
    if (firebaseApp && firebaseApp.getApp && firebaseMessaging && firebaseMessaging.default) {
      getApp = firebaseApp.getApp;
      messaging = firebaseMessaging.default;
      firebaseAvailable = true;
      console.log('✅ Firebase modules loaded successfully');
    }
  } catch (error: any) {
    console.warn('⚠️ Firebase modules not available - notifications will be disabled');
    console.warn('⚠️ Error:', error?.message || error);
    firebaseAvailable = false;
  }
};

// Load Firebase modules lazily (don't load immediately)
// This prevents crashes if Firebase isn't configured

export interface NotificationPayload {
  type?: string;
  screen?: string;
  data?: any;
}

class NotificationService {
  private navigationRef: any = null;
  private app: any;

  /**
   * Initialize notification service
   */
  async initialize(): Promise<void> {
    // Try to load Firebase modules if not already loaded
    if (!firebaseAvailable) {
      loadFirebaseModules();
    }
    
    // Check if Firebase modules are available first
    if (!getApp || !messaging || !firebaseAvailable) {
      console.warn('⚠️ Firebase modules not loaded - skipping notification initialization');
      console.warn('⚠️ App will continue without push notifications');
      return;
    }

    try {
      // Safely get Firebase app instance - wrap in try-catch to prevent crashes
      try {
        this.app = getApp();
        // Verify Firebase is actually initialized (not just placeholder)
        if (!this.app || !this.app.options) {
          console.warn('⚠️ Firebase app not properly initialized');
          return;
        }
      } catch (firebaseError: any) {
        console.warn('⚠️ Firebase not configured or not initialized:', firebaseError?.message || firebaseError);
        console.warn('⚠️ App will continue without push notifications');
        // Return early if Firebase isn't available - don't crash the app
        return;
      }
      
      // Request permission (non-blocking)
      try {
        await this.requestPermission();
      } catch (error) {
        console.warn('⚠️ Permission request failed:', error);
      }

      // Get FCM token (non-blocking)
      try {
        await this.getFCMToken();
      } catch (error) {
        console.warn('⚠️ FCM token retrieval failed:', error);
      }

      // Setup message handlers (non-blocking)
      try {
        this.setupMessageHandlers();
      } catch (error) {
        console.warn('⚠️ Message handler setup failed:', error);
      }
    } catch (error) {
      console.error('❌ Error initializing notification service:', error);
      // Don't throw - allow app to continue without notifications
    }
  }

  /**
   * Set navigation reference for redirection
   */
  setNavigationRef(ref: any): void {
    this.navigationRef = ref;
  }

  /**
   * Request notification permission
   */
  async requestPermission(): Promise<boolean> {
    try {
      if (!this.app) {
        console.warn('⚠️ Firebase app not available for permission request');
        return false;
      }
      const messagingInstance = messaging(this.app);
      const authStatus = await messagingInstance.requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('✅ Notification permission granted');
      }

      return enabled;
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
      return false;
    }
  }

  /**
   * Get FCM token
   */
  async getFCMToken(): Promise<string | null> {
    try {
      if (!this.app) {
        console.warn('⚠️ Firebase app not available for FCM token');
        return null;
      }
      const messagingInstance = messaging(this.app);
      const token = await messagingInstance.getToken();
      console.log('🔑 FCM Token:', token);
      await storageService.saveFCMToken(token);
      return token;
    } catch (error) {
      console.error('❌ Error getting FCM token:', error);
      return null;
    }
  }

  /**
   * Setup message handlers
   */
  setupMessageHandlers(): void {
    if (!this.app) {
      console.warn('⚠️ Firebase app not available for message handlers');
      return;
    }
    
    try {
      const messagingInstance = messaging(this.app);

    // Foreground messages
    messagingInstance.onMessage(async remoteMessage => {
      console.log('🔔 Foreground notification:', remoteMessage);

      // Show alert for foreground notification
      Alert.alert(
        remoteMessage.notification?.title || 'New Notification',
        remoteMessage.notification?.body || '',
        [
          {
            text: 'OK',
            onPress: () => {
              if (remoteMessage.data) {
                this.handleNotificationTap(remoteMessage.data);
              }
            },
          },
        ],
      );
    });

    // Background/Quit state messages
    messagingInstance.setBackgroundMessageHandler(async remoteMessage => {
      console.log('🔔 Background notification:', remoteMessage);
    });

    // Notification opened app from quit state
    messagingInstance
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            '🔔 Notification opened app from quit state:',
            remoteMessage,
          );
          // Handle notification tap after a delay to ensure navigation is ready
          setTimeout(() => {
            this.handleNotificationTap(remoteMessage.data);
          }, 2000);
        }
      });

    // Notification opened app from background state
    messagingInstance.onNotificationOpenedApp(remoteMessage => {
      console.log('🔔 Notification opened app from background:', remoteMessage);
      this.handleNotificationTap(remoteMessage.data);
    });
    } catch (error) {
      console.error('❌ Error setting up message handlers:', error);
      // Don't throw - allow app to continue without notification handlers
    }
  }

  /**
   * Handle notification tap
   */
  handleNotificationTap(data: any): void {
    console.log('👆 Notification tapped with data:', data);

    if (!this.navigationRef) {
      console.log('⚠️ Navigation ref not set, cannot navigate');
      return;
    }

    // Navigate based on notification data
    if (data?.screen) {
      try {
        this.navigationRef.navigate(data.screen, data.params || {});
      } catch (error) {
        console.error('❌ Navigation error:', error);
      }
    }
  }
}

export default new NotificationService();
