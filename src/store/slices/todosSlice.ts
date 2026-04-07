import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Todo, TodosResponse} from '../../types/Todo';


interface TodosState {
  todos: Todo[];
  allTodos: Todo[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  totalTodos: number;
  completedTodos: number;
}

const initialState: TodosState = {
  todos: [],
  allTodos: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
  totalTodos: 0,
  completedTodos: 0,
};

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    // Set todos data (from fetch)
    setTodos: (state, action: PayloadAction<TodosResponse>) => {
      state.todos = action.payload.todos;
      state.error = null;
    },
    setAllTodos: (state, action: PayloadAction<TodosResponse>) => {
      state.allTodos = action.payload.todos;
      state.totalTodos = action.payload.total;
      state.completedTodos = action.payload.todos.filter(
        t => t.completed,
      ).length;
      state.error = null;
    },

    // Add todo to list
    addTodoToList: (state, action: PayloadAction<Todo>) => {
      state.allTodos = [action.payload, ...state.allTodos];
      state.todos = [action.payload, ...state.todos];
      state.totalTodos += 1;
      if (action.payload.completed) {
        state.completedTodos += 1;
      }
      state.error = null;
    },

    // Update todo in list
    updateTodoInList: (state, action: PayloadAction<Todo>) => {
      const allIndex = state.allTodos.findIndex(
        t => t.id === action.payload.id,
      );
      if (allIndex !== -1) {
        state.allTodos[allIndex] = action.payload;
        state.completedTodos = state.allTodos.filter(t => t.completed).length;
      }

      const todosIndex = state.todos.findIndex(t => t.id === action.payload.id);
      if (todosIndex !== -1) {
        state.todos[todosIndex] = action.payload;
      }
      state.error = null;
    },

    // Remove todo from list
    removeTodoFromList: (state, action: PayloadAction<number>) => {
      const deletedTodo = state.allTodos.find(t => t.id === action.payload);
      state.allTodos = state.allTodos.filter(t => t.id !== action.payload);
      state.todos = state.todos.filter(t => t.id !== action.payload);

      if (deletedTodo) {
        state.totalTodos -= 1;
        if (deletedTodo.completed) {
          state.completedTodos -= 1;
        }
      }
      state.error = null;
    },
    // Optimistic toggle
    optimisticToggle: (state, action: PayloadAction<number>) => {
      const allTodo = state.allTodos.find(t => t.id === action.payload);
      if (allTodo) {
        allTodo.completed = !allTodo.completed;
        state.completedTodos = allTodo.completed
          ? state.completedTodos + 1
          : state.completedTodos - 1;
      }

      const todo = state.todos.find(t => t.id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    },

    // Optimistic delete
    optimisticDelete: (state, action: PayloadAction<number>) => {
      const deletedTodo = state.allTodos.find(t => t.id === action.payload);
      state.allTodos = state.allTodos.filter(t => t.id !== action.payload);
      state.todos = state.todos.filter(t => t.id !== action.payload);

      if (deletedTodo) {
        state.totalTodos -= 1;
        if (deletedTodo.completed) {
          state.completedTodos -= 1;
        }
      }
      state.error = null;
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Clear error
    clearError: state => {
      state.error = null;
    },

    // Clear all todos
    clearTodos: state => {
      state.todos = [];
      state.totalTodos = 0;
      state.completedTodos = 0;
      state.error = null;
    },
  },
});

export const {
  setTodos,
  setAllTodos,
  addTodoToList,
  updateTodoInList,
  removeTodoFromList,
  setLoading,
  setError,
  clearError,
  clearTodos,
  optimisticToggle,
  optimisticDelete,
} = todosSlice.actions;

export default todosSlice.reducer;
