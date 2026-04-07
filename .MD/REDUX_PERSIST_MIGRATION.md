# Redux Persist Migration Guide

## Overview

This app has been successfully migrated from manual AsyncStorage management to **Redux Persist**. This provides automatic state persistence and rehydration for a better architecture.

## What Changed

### ✅ Benefits of Redux Persist

1. **Automatic Persistence**: Redux state automatically syncs with AsyncStorage
2. **Automatic Rehydration**: State is restored on app restart without manual checks
3. **Simpler Code**: No need for manual storage operations in actions
4. **Single Source of Truth**: Redux state is always in sync with storage
5. **Better Performance**: Optimized batching and caching
6. **Persist Multiple Slices**: Both `auth` and `todos` state are now persisted

### 📦 Package Added

```json
"redux-persist": "^6.0.0"
```

### 🔧 Files Modified

#### 1. **Store Configuration** (`src/store/index.ts`)
- Added Redux Persist configuration
- Wrapped root reducer with `persistReducer`
- Created `persistor` for PersistGate
- Configured middleware to ignore Redux Persist actions

#### 2. **App Entry Point** (`App.tsx`)
- Added `PersistGate` component to wrap the app
- Removed manual `checkAuthStatus` call
- Simplified initialization - token is set from Redux state after rehydration
- Shows SplashScreen during rehydration

#### 3. **Auth Slice** (`src/store/slices/authSlice.ts`)
- Added `user` property to store full user data
- Enhanced `setLoginData` to store complete user information
- Simplified `clearAuthData` to reset to initial state

#### 4. **Auth Actions** (`src/store/actions/authActions.ts`)
- **Removed**: Manual `storageService` calls for auth tokens and user data
- **Removed**: `checkAuthStatus` function (no longer needed!)
- **Removed**: `getCurrentUser` function (use Redux state instead)
- Simplified `userLogin` - no manual storage operations
- Simplified `userLogout` - Redux Persist handles cleanup
- Simplified `refreshToken` - automatic persistence

#### 5. **Storage Service** (`src/services/storage.ts`)
- **Removed**: Auth token management methods
- **Removed**: User data management methods
- **Kept**: Only FCM token methods (not in Redux state)
- Now focused solely on non-Redux data

#### 6. **Auth Types** (`src/types/Auth.ts`)
- Added `AuthUser` interface
- Added `user` property to `authState`

#### 7. **Screens Updated**
- `HomeScreen.tsx`: Get user from Redux state
- `ProfileScreen.tsx`: Get user from Redux state
- `TodoScreen.tsx`: Get user from Redux state
- **Removed**: All `getCurrentUser` async calls
- **Removed**: Local user state management

## How It Works

### State Persistence

Redux Persist automatically:
1. Listens to Redux state changes
2. Serializes state to JSON
3. Saves to AsyncStorage
4. Handles throttling and batching

### State Rehydration

On app startup:
1. `PersistGate` shows SplashScreen
2. Redux Persist reads from AsyncStorage
3. State is restored to Redux store
4. `PersistGate` renders app once complete
5. App initialization sets API token from rehydrated state

## Usage in Components

### ❌ Old Way (Manual AsyncStorage)

```typescript
import {getCurrentUser} from '../store/actions';

const [user, setUser] = useState(null);

useEffect(() => {
  const loadUser = async () => {
    const userData = await getCurrentUser();
    setUser(userData);
  };
  loadUser();
}, []);
```

### ✅ New Way (Redux Persist)

```typescript
import {useAppSelector} from '../store/hooks';

// User data automatically available from persisted Redux state
const user = useAppSelector(state => (state.auth as any).user);

// No useEffect needed - data is already there!
```

## Configuration

### What's Persisted

```typescript
const persistConfig = {
  key: 'root',
  version: 1,
  storage: AsyncStorage,
  whitelist: ['auth', 'todos'], // Only persist these slices
};
```

### Middleware Configuration

```typescript
middleware: getDefaultMiddleware =>
  getDefaultMiddleware({
    serializableCheck: {
      // Ignore Redux Persist actions
      ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
    },
  }),
```

## Testing

### Test Login Persistence

1. Login to the app
2. Close the app completely
3. Reopen the app
4. ✅ You should remain logged in (no login screen)

### Test Todos Persistence

1. Login and navigate to Todos
2. Add some todos
3. Close the app completely
4. Reopen the app
5. ✅ Your todos should still be there

### Clear Persisted Data (Development)

If you need to clear persisted data during development:

```typescript
import {persistor} from './src/store';

// Clear all persisted state
persistor.purge();
```

Or manually clear AsyncStorage:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.clear();
```

## Debugging

### Check Persisted Data

You can inspect what's stored in AsyncStorage:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.getAllKeys().then(keys => {
  console.log('AsyncStorage Keys:', keys);
  // Look for 'persist:root'
  
  AsyncStorage.getItem('persist:root').then(data => {
    console.log('Persisted State:', JSON.parse(data));
  });
});
```

### Redux DevTools

Redux Persist actions will appear in Redux DevTools:
- `persist/REHYDRATE` - State restored from storage
- `persist/PERSIST` - State saved to storage

## Migration Checklist

- [x] Install `redux-persist`
- [x] Configure persist store and persistor
- [x] Wrap app with `PersistGate`
- [x] Update auth slice to store user data
- [x] Remove manual AsyncStorage operations from actions
- [x] Remove `checkAuthStatus` function
- [x] Remove `getCurrentUser` function
- [x] Update screens to use Redux state
- [x] Clean up storage service
- [x] Test login persistence
- [x] Test todos persistence

## Additional Resources

- [Redux Persist Documentation](https://github.com/rt2zz/redux-persist)
- [React Native AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [Redux Toolkit](https://redux-toolkit.js.org/)

## Notes

- The `(state.auth as any).user` type assertion is a temporary workaround for TypeScript type inference with `persistReducer`. This will be properly typed in a future update.
- Redux Persist uses AsyncStorage by default, which has a 6MB limit on Android. This is sufficient for most apps.
- All state is serialized to JSON, so avoid storing non-serializable data (functions, Date objects, etc.)

## Future Enhancements

Consider these enhancements:

1. **Selective Persistence**: Only persist specific parts of state
2. **State Migrations**: Handle schema changes between app versions
3. **Encryption**: Encrypt sensitive data before persisting
4. **Timeout**: Add timeout for rehydration to handle corrupted data

```typescript
// Example: Persist only specific fields
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'todos'],
  stateReconciler: autoMergeLevel2,
  transforms: [
    // Add encryption transform
  ],
};
```

