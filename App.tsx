/**
 * Listo - Main Application Entry Point
 * Features:
 * - Splash Screen with auth token checking
 * - Token-based navigation (Auth Stack vs Main Stack)
 * - Bottom Tabs with 5 screens
 * - Push Notifications with redirection
 * - Persistent login with Redux Persist
 * - Redux Toolkit for state management
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import BootSplash from 'react-native-bootsplash';
import SplashScreen from './src/screens/SplashScreen';
import AuthNavigator from './src/navigation/AuthNavigator';
import BottomTabNavigator from './src/navigation/BottomTabNavigator';
import notificationService from './src/services/notifications';
import { store, persistor } from './src/store';
import { useAppSelector } from './src/store/hooks';
import NetworkManager from './src/services/NetworkManager';

const Stack = createNativeStackNavigator();

// Main App Component (wrapped with Redux)
function AppContent({
  reduxStore,
}: {
  reduxStore: { getState: () => { auth: { accessToken: string } } };
}) {
  const [showScreenLoader, setShowScreenLoader] = useState(false);
  const navigationRef = useRef<any>(null);
  const screenLoaderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const isAuthenticated = useAppSelector(state => state.auth.isAuthorized);
  const accessToken = useAppSelector(state => state.auth.accessToken);

  // Set token getter and in-memory token synchronously during render so they're ready before any child effect (e.g. fetchTodos) runs
  const authState = (reduxStore.getState() as { auth: { accessToken: string } })
    .auth;
  const token = authState?.accessToken || null;
  NetworkManager.setAuthToken(token || null);
  NetworkManager.setTokenGetter(
    () =>
      (reduxStore.getState() as { auth: { accessToken: string } }).auth
        ?.accessToken || null,
  );

  const initializeNotifications = async () => {
    try {
      await notificationService.initialize();
      // Set navigation reference after initialization
      if (navigationRef.current) {
        notificationService.setNavigationRef(navigationRef.current);
      }
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  };

  // Initialize app once on mount
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Set auth token in NetworkManager if available (after rehydration)
        if (accessToken) {
          NetworkManager.setAuthToken(accessToken);
        }

        // Initialize notifications (don't block on this - fire and forget)
        setTimeout(() => {
          initializeNotifications().catch(error => {
            console.error('Notification initialization failed:', error);
          });
        }, 1000);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        // Hide native bootsplash after app is ready (with fade)
        await BootSplash.hide({ fade: true });
      }
    };

    initializeApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Update API token when accessToken changes
  useEffect(() => {
    if (accessToken) {
      NetworkManager.setAuthToken(accessToken);
    }
  }, [accessToken]);

  useEffect(() => {
    return () => {
      if (screenLoaderTimerRef.current) {
        clearTimeout(screenLoaderTimerRef.current);
      }
    };
  }, []);

  const showLoaderForTransition = () => {
    setShowScreenLoader(true);
    if (screenLoaderTimerRef.current) {
      clearTimeout(screenLoaderTimerRef.current);
    }
    screenLoaderTimerRef.current = setTimeout(() => {
      setShowScreenLoader(false);
    }, 300);
  };

  try {
    return (
      <View style={styles.appContainer}>
        <NavigationContainer
          ref={navigationRef}
          onReady={() => {
            // Set navigation reference once navigation is ready
            if (navigationRef.current) {
              notificationService.setNavigationRef(navigationRef.current);
            }
          }}
          onStateChange={showLoaderForTransition}
        >
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {isAuthenticated ? (
              <Stack.Screen name="Main" component={BottomTabNavigator} />
            ) : (
              <Stack.Screen name="Auth" component={AuthNavigator} />
            )}
          </Stack.Navigator>
        </NavigationContainer>
        {showScreenLoader ? (
          <View style={styles.screenLoader}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : null}
      </View>
    );
  } catch (error) {
    console.error('❌ Error rendering NavigationContainer:', error);
    return <SplashScreen />;
  }
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <SplashScreen />;
    }

    return this.props.children;
  }
}

// PersistGate with timeout wrapper to prevent hanging
function SafePersistGate({ children }: { children: React.ReactNode }) {
  const [forceShow, setForceShow] = React.useState(false);

  React.useEffect(() => {
    // Force show content after 3 seconds max, even if PersistGate hasn't lifted
    const timeout = setTimeout(() => {
      console.warn('⚠️ PersistGate timeout - forcing app to show');
      setForceShow(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, []);

  if (forceShow) {
    // If timeout occurred, render children directly (bypass PersistGate)
    return <>{children}</>;
  }

  return (
    <PersistGate
      loading={<SplashScreen />}
      persistor={persistor}
      onBeforeLift={() => {
        console.log('✅ PersistGate: Redux Persist rehydration complete');
      }}
    >
      {children}
    </PersistGate>
  );
}

// Root App Component with Redux Provider and Redux Persist
function App() {
  console.log('🚀 App component rendering...');

  try {
    return (
      <ErrorBoundary>
        <Provider store={store}>
          <SafePersistGate>
            <AppContent reduxStore={store as any} />
          </SafePersistGate>
        </Provider>
      </ErrorBoundary>
    );
  } catch (error) {
    console.error('❌ Fatal error in App root:', error);
    return <SplashScreen />;
  }
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  screenLoader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
