import NetworkManager from '../../services/NetworkManager';
import apiEndPoints from '../../services/apiEndPoints';
import {AppDispatch} from '..';
import {
  setAllTodos,
  addTodoToList,
  updateTodoInList,
  removeTodoFromList,
  setLoading,
  setError,
  setTodos,
} from '../slices/todosSlice';
import {
  Todo,
  TodosResponse,
  AddTodoRequest,
  UpdateTodoRequest,
} from '../../types/Todo';

/** Unwrap API response: backend may return { data } or the value directly */
const getData = (res: any) => res?.data ?? res;

/**
 * Todos Actions
 * NetworkManager auto-sends x-auth-token from in-memory token (set at login and app rehydration).
 */

// Fetch all todos with pagination
export const fetchTodos =
  (params?: {limit?: number; skip?: number}) =>
  async (dispatch: AppDispatch) => {
    try {
      dispatch(setLoading(true));
      const {limit = 30, skip = 0} = params || {};

      const response = await NetworkManager.get(
        `${apiEndPoints.GET_ALL_TODOS}?limit=${limit}&skip=${skip}`,
      );

      if (response.apiSuccess && response.status === 200) {
        const data = getData(response.responseData) as TodosResponse;
        if (data) {
          dispatch(setAllTodos(data));
          return data;
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Failed to fetch todos',
      );
    } catch (error: any) {
      dispatch(setError(error.message || 'Failed to fetch todos'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

// Fetch todos by user ID
export const fetchTodosByUserId =
  (params: {userId: number; limit?: number; skip?: number}) =>
  async (dispatch: AppDispatch) => {
    try {
      dispatch(setLoading(true));
      const {userId, limit = 30, skip = 0} = params;

      const endpoint = apiEndPoints.TODOS_USER.replace(
        '{userId}',
        userId.toString(),
      );
      const response = await NetworkManager.get(
        `${endpoint}?limit=${limit}&skip=${skip}`,
      );
      if (response.apiSuccess && response.status === 200) {
        const data = getData(response.responseData) as TodosResponse;
        if (data) {
          dispatch(setTodos(data));
          return data;
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Failed to fetch user todos',
      );
    } catch (error: any) {
      dispatch(setError(error.message || 'Failed to fetch user todos'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

// Add new todo
export const addTodo =
  (todo: AddTodoRequest) => async (dispatch: AppDispatch) => {
    try {
      const response = await NetworkManager.post(apiEndPoints.ADD_TODO, todo);

      if (
        response.apiSuccess &&
        (response.status === 200 || response.status === 201)
      ) {
        const data = getData(response.responseData) as Todo;
        if (data) {
          dispatch(addTodoToList(data));
          return data;
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Failed to add todo',
      );
    } catch (error: any) {
      dispatch(setError(error.message || 'Failed to add todo'));
      throw error;
    }
  };

// Update todo
export const updateTodo =
  (params: {id: number; updates: UpdateTodoRequest}) =>
  async (dispatch: AppDispatch) => {
    try {
      const {id, updates} = params;
      const endpoint = `${apiEndPoints.TODOS}${id}`;

      const response = await NetworkManager.put(endpoint, updates);

      if (response.apiSuccess && response.status === 200) {
        const data = getData(response.responseData) as Todo;
        if (data) {
          dispatch(updateTodoInList(data));
          return data;
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Failed to update todo',
      );
    } catch (error: any) {
      dispatch(setError(error.message || 'Failed to update todo'));
      throw error;
    }
  };

// Toggle todo completion
export const toggleTodoComplete =
  (todo: Todo) => async (dispatch: AppDispatch) => {
    try {
      const endpoint = `${apiEndPoints.TODOS}${todo.id}`;
      const response = await NetworkManager.put(endpoint, {
        completed: !todo.completed,
      });

      if (response.apiSuccess && response.status === 200) {
        const data = getData(response.responseData) as Todo;
        if (data) {
          dispatch(updateTodoInList(data));
          return data;
        }
      }

      throw new Error(
        (response.responseData as any)?.message || 'Failed to toggle todo',
      );
    } catch (error: any) {
      dispatch(setError(error.message || 'Failed to toggle todo'));
      throw error;
    }
  };

// Delete todo
export const deleteTodo = (id: number) => async (dispatch: AppDispatch) => {
  try {
    const endpoint = `${apiEndPoints.TODOS}${id}`;

    const response = await NetworkManager.delete(endpoint);

    if (response.apiSuccess && response.status === 200) {
      dispatch(removeTodoFromList(id));
      return id;
    }

    throw new Error(
      (response.responseData as any)?.message || 'Failed to delete todo',
    );
  } catch (error: any) {
    dispatch(setError(error.message || 'Failed to delete todo'));
    throw error;
  }
};
