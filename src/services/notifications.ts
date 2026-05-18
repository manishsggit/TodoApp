import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { getApps } from '@react-native-firebase/app';
import notifee, { AndroidImportance } from '@notifee/react-native';
import storageService from './storage';

export interface NotificationPayload {
  type?: string;
  screen?: string;
  data?: any;
}

export const ANDROID_CHANNEL_ID = 'default';

/** Create Android notification channel — must exist before displaying any notification */
export async function createAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await notifee.createChannel({
    id: ANDROID_CHANNEL_ID,
    name: 'Default Notifications',
    importance: AndroidImportance.HIGH,
  });
}

/** Display a local notification via Notifee (foreground on Android, also works on iOS) */
export async function displayNotification(
  title: string,
  body: string,
): Promise<void> {
  await notifee.displayNotification({
    title,
    body,
    android: {
      channelId: ANDROID_CHANNEL_ID,
      importance: AndroidImportance.HIGH,
      pressAction: { id: 'default' },
    },
  });
}

class NotificationService {
  private navigationRef: any = null;
  private handlersRegistered = false;
  private unsubscribeOnMessage: (() => void) | null = null;

  setNavigationRef(ref: any): void {
    this.navigationRef = ref;
  }

  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      return result === PermissionsAndroid.RESULTS.GRANTED;
    }
    // iOS
    const authStatus = await messaging().requestPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  }

  async getFCMToken(): Promise<string | null> {
    try {
      const token = await messaging().getToken();
      console.log('========== FCM TOKEN ==========');
      console.log(token);
      console.log('================================');
      await storageService.saveFCMToken(token);
      return token;
    } catch (error) {
      console.error('❌ Error getting FCM token:', error);
      return null;
    }
  }

  setupMessageHandlers(): void {
    if (this.handlersRegistered) return;
    this.handlersRegistered = true;

    // Foreground — Android needs manual display via Notifee (FCM doesn't auto-show in foreground).
    // iOS is handled by messaging_ios_foreground_presentation_options in firebase.json, skip Notifee there.
    this.unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
      console.log('🔔 Foreground notification:', remoteMessage);
      if (Platform.OS === 'android') {
        const title = remoteMessage.notification?.title ?? 'New Notification';
        const body = remoteMessage.notification?.body ?? '';
        await displayNotification(title, body);
      }
      if (remoteMessage.data) {
        this.handleNotificationTap(remoteMessage.data);
      }
    });

    // App opened from background by tapping notification
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('🔔 Notification opened app from background:', remoteMessage);
      if (remoteMessage.data) {
        this.handleNotificationTap(remoteMessage.data);
      }
    });

    // App opened from quit state by tapping notification
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data) {
          console.log('🔔 Notification opened app from quit state:', remoteMessage);
          setTimeout(() => this.handleNotificationTap(remoteMessage.data), 1000);
        }
      });
  }

  async initialize(): Promise<void> {
    if (getApps().length === 0) {
      console.warn('⚠️ Firebase not configured — add GoogleService-Info.plist / google-services.json to enable notifications');
      return;
    }
    try {
      // Create Android channel first — must exist before any notification is shown
      await createAndroidChannel();
      await this.requestPermission();
      await this.getFCMToken();
      this.setupMessageHandlers();
    } catch (error) {
      console.error('❌ Error initializing notifications:', error);
    }
  }

  handleNotificationTap(data: any): void {
    if (!this.navigationRef || !data?.screen) return;
    try {
      this.navigationRef.navigate(data.screen, data.params ?? {});
    } catch (error) {
      console.error('❌ Navigation error:', error);
    }
  }
}

export default new NotificationService();
