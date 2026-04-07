# Redux Flow Diagram - Actions & Slices Pattern

## Overview

This document explains how Redux Toolkit's **Actions** and **Slices** work together in Listo.

---

## Architecture Pattern

### Separation of Concerns

```
┌─────────────────────────────────────────────────────────────┐
│                        COMPONENT                             │
│  (LoginScreen, TodoScreen, etc.)                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ dispatch(action)
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    ACTIONS LAYER                             │
│  (src/store/actions/)                                       │
│  • authActions.ts - API calls for authentication           │
│  • todosActions.ts - API calls for todos                   │
│                                                             │
│  Purpose: Business Logic & API Calls                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ calls service
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    SERVICES LAYER                            │
│  (src/services/)                                            │
│  • auth.ts - Authentication API                             │
│  • todos.ts - Todos API                                     │
│  • api.ts - Base API client                                 │
│                                                             │
│  Purpose: HTTP Requests & API Communication                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP request
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL API                              │
│  (DummyJSON API)                                            │
│  • POST /auth/login                                         │
│  • GET /todos                                               │
│  • etc.                                                     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ response/error
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    ACTIONS LAYER                             │
│  Returns data or error to Redux                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ dispatches fulfilled/rejected
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    SLICES LAYER                              │
│  (src/store/slices/)                                        │
│  • authSlice.ts - Auth state management                     │
│  • todosSlice.ts - Todos state management                   │
│                                                             │
│  Purpose: State Structure & Updates                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ updates state
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    REDUX STORE                               │
│  (src/store/index.ts)                                       │
│  {                                                          │
│    auth: {...},                                             │
│    todos: {...}                                             │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ state change triggers re-render
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                        COMPONENT                             │
│  Re-renders with new data                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Detailed Flow Example: Login

### Step-by-Step Flow

```
1. USER ACTION
   ┌─────────────────────────────────────┐
   │  LoginScreen.tsx                    │
   │  User clicks "Login" button         │
   └─────────────────────────────────────┘
                  │
                  ↓
2. DISPATCH ACTION
   ┌─────────────────────────────────────┐
   │  dispatch(loginUser({               │
   │    username: 'emilys',              │
   │    password: 'emilyspass'           │
   │  }))                                │
   └─────────────────────────────────────┘
                  │
                  ↓
3. ACTION EXECUTES (authActions.ts)
   ┌─────────────────────────────────────┐
   │  createAsyncThunk('auth/login')     │
   │  • Receives username & password     │
   │  • Calls authService.login()        │
   └─────────────────────────────────────┘
                  │
                  ↓
4. SERVICE CALL (auth.ts)
   ┌─────────────────────────────────────┐
   │  authService.login()                │
   │  • Makes HTTP POST request          │
   │  • URL: /auth/login                 │
   │  • Saves token to AsyncStorage      │
   └─────────────────────────────────────┘
                  │
                  ↓
5. API RESPONSE (DummyJSON)
   ┌─────────────────────────────────────┐
   │  Response: {                        │
   │    id: 1,                           │
   │    username: 'emilys',              │
   │    email: 'emily@example.com',      │
   │    firstName: 'Emily',              │
   │    lastName: 'Johnson',             │
   │    accessToken: 'eyJhbG...',        │
   │    ...                              │
   │  }                                  │
   └─────────────────────────────────────┘
                  │
                  ↓
6. ACTION RETURNS DATA
   ┌─────────────────────────────────────┐
   │  return response;                   │
   │  (loginUser.fulfilled)              │
   └─────────────────────────────────────┘
                  │
                  ↓
7. SLICE HANDLES RESPONSE (authSlice.ts)
   ┌─────────────────────────────────────┐
   │  extraReducers: {                   │
   │    loginUser.fulfilled: (state) => {│
   │      state.user = action.payload;   │
   │      state.isAuthenticated = true;  │
   │      state.isLoading = false;       │
   │      state.error = null;            │
   │    }                                │
   │  }                                  │
   └─────────────────────────────────────┘
                  │
                  ↓
8. STORE UPDATED
   ┌─────────────────────────────────────┐
   │  Redux Store State:                 │
   │  {                                  │
   │    auth: {                          │
   │      user: {...},                   │
   │      isAuthenticated: true,         │
   │      isLoading: false,              │
   │      error: null                    │
   │    }                                │
   │  }                                  │
   └─────────────────────────────────────┘
                  │
                  ↓
9. COMPONENT RE-RENDERS
   ┌─────────────────────────────────────┐
   │  App.tsx detects:                   │
   │  isAuthenticated = true             │
   │  → Navigates to Main Stack          │
   └─────────────────────────────────────┘
```

---

## Actions vs Slices Comparison

### Actions (API Calls)

**File:** `src/store/actions/authActions.ts`

```typescript
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({username, password}, {rejectWithValue}) => {
    try {
      // 1. Call API service
      const response = await authService.login(username, password);

      // 2. Return data (goes to slice)
      return response;
    } catch (error: any) {
      // 3. Return error (goes to slice)
      return rejectWithValue(error.message);
    }
  },
);
```

**Responsibilities:**

- ✅ Make API calls
- ✅ Handle async operations
- ✅ Error handling
- ✅ Return data to slices
- ❌ Does NOT manage state
- ❌ Does NOT define state structure

### Slices (State Management)

**File:** `src/store/slices/authSlice.ts`

```typescript
const authSlice = createSlice({
  name: 'auth',

  // 1. Define state structure
  initialState: {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  },

  // 2. Synchronous actions
  reducers: {
    clearError: state => {
      state.error = null;
    },
  },

  // 3. Handle async actions from actions/
  extraReducers: builder => {
    builder.addCase(loginUser.pending, state => {
      state.isLoading = true;
    });

    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    });

    builder.addCase(loginUser.rejected, (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    });
  },
});
```

**Responsibilities:**

- ✅ Define state structure
- ✅ Define initial state
- ✅ Update state based on actions
- ✅ Provide synchronous actions
- ❌ Does NOT make API calls
- ❌ Does NOT handle business logic

---

## Complete Todo CRUD Example

### 1. Fetch Todos

```
Component (TodoScreen)
    ↓
dispatch(fetchTodosByUserId({userId: 1}))
    ↓
Action (todosActions.ts)
    ↓ calls
todoService.getTodosByUserId(1)
    ↓ HTTP GET
API: /todos/user/1
    ↓ returns
{todos: [...], total: 10}
    ↓ dispatches
fetchTodosByUserId.fulfilled
    ↓ handled by
Slice (todosSlice.ts)
    ↓ updates
state.todos = action.payload.todos
state.totalTodos = action.payload.total
    ↓
Component re-renders with todos
```

### 2. Add Todo (with Optimistic Update)

```
Component (TodoScreen)
    ↓
dispatch(addTodo({todo: 'Buy milk', completed: false, userId: 1}))
    ↓
Action (todosActions.ts)
    ↓ calls
todoService.addTodo({...})
    ↓ HTTP POST
API: /todos/add
    ↓ returns
{id: 151, todo: 'Buy milk', completed: false, userId: 1}
    ↓ dispatches
addTodo.fulfilled
    ↓ handled by
Slice (todosSlice.ts)
    ↓ updates
state.todos.unshift(action.payload)
state.totalTodos += 1
    ↓
Component re-renders with new todo at top
```

### 3. Toggle Todo (with Optimistic Update)

```
Component (TodoScreen)
    ↓ STEP 1: Optimistic update
dispatch(optimisticToggle(todoId))
    ↓ handled by
Slice (todosSlice.ts) - synchronous action
    ↓ immediately updates
todo.completed = !todo.completed
    ↓
Component shows instant feedback
    ↓ STEP 2: Sync with server
dispatch(toggleTodoComplete(todo))
    ↓
Action (todosActions.ts)
    ↓ calls
todoService.updateTodo(id, {completed: true})
    ↓ HTTP PUT
API: /todos/1
    ↓ returns
{id: 1, todo: '...', completed: true}
    ↓ dispatches
toggleTodoComplete.fulfilled
    ↓ handled by
Slice (todosSlice.ts)
    ↓ confirms update
state.todos[index] = action.payload
    ↓
If error occurs → refetch all todos to revert
```

---

## Import Patterns

### ✅ Recommended Pattern

```typescript
// In components - import from central actions folder
import {loginUser, fetchTodos, addTodo} from '@/store/actions';
import {clearError, optimisticToggle} from '@/store/slices/todosSlice';

// Use in component
const dispatch = useAppDispatch();

// Async actions (API calls)
await dispatch(loginUser({username, password}));
await dispatch(fetchTodos({limit: 30}));

// Synchronous actions (state updates)
dispatch(clearError());
dispatch(optimisticToggle(todoId));
```

### Alternative: Namespace Pattern

```typescript
import * as AuthActions from '@/store/actions/authActions';
import * as TodosActions from '@/store/actions/todosActions';

dispatch(AuthActions.loginUser({username, password}));
dispatch(TodosActions.fetchTodos({limit: 30}));
```

---

## State Lifecycle

### Pending State

```
User clicks button
    ↓
dispatch(action())
    ↓
action.pending dispatched
    ↓
Slice: state.isLoading = true
    ↓
Component shows loading indicator
```

### Fulfilled State

```
API returns success
    ↓
action.fulfilled dispatched
    ↓
Slice:
  - state.data = action.payload
  - state.isLoading = false
  - state.error = null
    ↓
Component shows data
```

### Rejected State

```
API returns error
    ↓
action.rejected dispatched
    ↓
Slice:
  - state.error = action.payload
  - state.isLoading = false
    ↓
Component shows error message
```

---

## Benefits of This Pattern

### 1. Separation of Concerns

```
Actions  → What to do (API calls)
Slices   → How to store (state structure)
Services → How to communicate (HTTP)
```

### 2. Reusability

```
Same action can be used in multiple components
Same slice handles all related state updates
```

### 3. Testability

```
Test actions independently (mock services)
Test slices independently (mock actions)
Test services independently (mock API)
```

### 4. Maintainability

```
Easy to find: All API calls in actions/
Easy to modify: Change API call without touching state
Easy to debug: Clear flow from action → service → slice
```

### 5. Scalability

```
Add new actions without modifying slices
Add new slices without modifying actions
Add new features following same pattern
```

---

## Common Patterns

### Pattern 1: Simple Fetch

```typescript
// Component
useEffect(() => {
  dispatch(fetchTodos({limit: 30}));
}, []);

// Action makes API call
// Slice updates state
// Component re-renders
```

### Pattern 2: Optimistic Update

```typescript
// Component
const handleToggle = async todo => {
  // 1. Optimistic update (instant)
  dispatch(optimisticToggle(todo.id));

  try {
    // 2. Sync with server
    await dispatch(toggleTodoComplete(todo)).unwrap();
  } catch (error) {
    // 3. Revert on error
    dispatch(fetchTodos());
  }
};
```

### Pattern 3: Error Handling

```typescript
// Component
const handleLogin = async () => {
  try {
    const user = await dispatch(loginUser({username, password})).unwrap();
    Alert.alert('Success', `Welcome ${user.firstName}!`);
  } catch (error) {
    Alert.alert('Error', error);
  }
};
```

### Pattern 4: Loading States

```typescript
// Component
const {isLoading, error, data} = useAppSelector(state => state.todos);

if (isLoading) return <Spinner />;
if (error) return <Error message={error} />;
return <TodoList todos={data} />;
```

---

## Summary

### Actions Folder

- **Purpose:** Business logic & API calls
- **Contains:** `createAsyncThunk` functions
- **Imports:** Services
- **Exports:** Async actions

### Slices Folder

- **Purpose:** State management
- **Contains:** State structure, reducers, sync actions
- **Imports:** Actions (for extraReducers)
- **Exports:** Reducer, sync actions, selectors

### Flow

```
Component → Action → Service → API → Service → Action → Slice → Store → Component
```

This pattern ensures **clean separation**, **easy testing**, and **scalable architecture**! 🚀
