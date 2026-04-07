import {configureStore} from '@reduxjs/toolkit';
import type {AnyAction} from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import type {PersistPartial} from 'redux-persist/es/persistReducer';
import {Reducer} from 'redux';
import type {ThunkDispatch} from 'redux-thunk';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {combineReducers} from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import todosReducer from './slices/todosSlice';

// Safely initialize AsyncStorage with error handling
let storage = AsyncStorage;
try {
  // Test AsyncStorage availability
  if (!AsyncStorage) {
    throw new Error('AsyncStorage not available');
  }
} catch (error) {
  console.warn('⚠️ AsyncStorage not available, using memory storage');
  // Fallback to memory storage if AsyncStorage fails
  storage = {
    getItem: async () => null,
    setItem: async () => {},
    removeItem: async () => {},
  } as any;
}

// Redux Persist Configuration
const persistConfig = {
  key: 'root',
  version: 1,
  storage: storage,
  whitelist: ['auth'], // Only persist auth
  timeout: 5000, // 5 second timeout for persistence operations
};

// Combine Reducers
const rootReducer = combineReducers({
  auth: authReducer,
  todos: todosReducer,
});

type AppStore = ReturnType<typeof configureStore>;
type AppPersistor = ReturnType<typeof persistStore>;

type RootReducerState = ReturnType<typeof rootReducer>;

// Create Persisted Reducer with error handling
let persistedReducer: Reducer<RootReducerState & PersistPartial>;
try {
  persistedReducer = persistReducer<RootReducerState>(
    persistConfig,
    rootReducer,
  );
  console.log('✅ Persisted reducer created successfully');
} catch (error) {
  console.error('❌ Failed to create persisted reducer:', error);
  // Fallback to non-persisted reducer if persist fails
  persistedReducer =
    rootReducer as unknown as Reducer<RootReducerState & PersistPartial>;
}

// Configure Store with Redux Persist
let store: AppStore;
try {
  store = configureStore({
    reducer: persistedReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });
  console.log('✅ Redux store created successfully');
} catch (error) {
  console.error('❌ Failed to create Redux store:', error);
  // Create a minimal store as fallback
  store = configureStore({
    reducer: rootReducer,
  });
}

// Create Persistor with error handling
let persistor: AppPersistor;
try {
  persistor = persistStore(store);
  console.log('✅ Redux Persist persistor created successfully');
} catch (error) {
  console.error('❌ Failed to create persistor:', error);
  // Create a mock persistor that doesn't persist
  persistor = {
    persist: () => Promise.resolve(),
    purge: () => Promise.resolve(),
    flush: () => Promise.resolve(),
    pause: () => {},
    resume: () => {},
  } as any;
}

// Export store and persistor
export {store, persistor};

// Infer the `RootState` and `AppDispatch` types
// Use rootReducer instead of store.getState for better type inference
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

// Store is guaranteed to be created above (either successfully or with fallback)
// This check is just for TypeScript
if (typeof store === 'undefined') {
  throw new Error('Redux store was not initialized');
}
