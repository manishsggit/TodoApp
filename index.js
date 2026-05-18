/**
 * @format
 */

import React, { useState, useEffect } from 'react';
import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { createAndroidChannel, displayNotification } from './src/services/notifications';
import App from './App';
import { name as appName } from './app.json';

// Must be registered outside any component — handles notifications when app is killed/background
// Guarded: crashes if Firebase config files (GoogleService-Info.plist / google-services.json) are missing
try {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('🔔 Background message received:', remoteMessage);
    // FCM auto-displays notification payloads in background/quit on Android.
    // For data-only messages (no notification field) display manually via Notifee.
    if (!remoteMessage.notification && remoteMessage.data) {
      await createAndroidChannel();
      await displayNotification(
        remoteMessage.data.title ?? 'New Notification',
        remoteMessage.data.body ?? '',
      );
    }
  });
} catch (e) {
  console.warn('⚠️ Firebase not configured — background handler skipped:', e?.message);
}

// On iOS, a background message launch mounts the full React tree.
// Guard against side-effects by rendering nothing when headless.
function HeadlessCheck({ isHeadless }) {
  if (isHeadless) {
    return null;
  }
  return <App />;
}

function AppWithHeadlessCheck() {
  const [isHeadless, setIsHeadless] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      messaging()
        .getIsHeadless()
        .then(headless => {
          setIsHeadless(headless);
          setReady(true);
        })
        .catch(() => setReady(true));
    } catch {
      // Firebase not configured yet — render normally
      setReady(true);
    }
  }, []);

  if (!ready) return null;

  return <HeadlessCheck isHeadless={isHeadless} />;
}

AppRegistry.registerComponent(appName, () => AppWithHeadlessCheck);
