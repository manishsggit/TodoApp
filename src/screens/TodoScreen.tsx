import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../store/hooks.ts';
import {
  fetchTodosByUserId,
  addTodo,
  toggleTodoComplete,
  deleteTodo,
} from '../store/actions';
import { optimisticToggle, optimisticDelete } from '../store/slices/todosSlice';
import { Todo } from '../types/Todo';
import { COLORS } from '../constants';
import { TodoHeader, EmptyState, TodoItem, AddTodoModal } from '../components';

const TodoScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { todos, isLoading } = useAppSelector(state => state.todos);
  const user = useAppSelector(state => (state.auth as any).user);

  const [modalVisible, setModalVisible] = useState(false);
  const [todoText, setTodoText] = useState('');
  const [isAddingTodo, setIsAddingTodo] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchTodosByUserId({ userId: user.id }));
    }
  }, [dispatch, user?.id]);

  const handleRefresh = useCallback(async () => {
    if (user?.id) {
      setRefreshing(true);
      try {
        await dispatch(fetchTodosByUserId({ userId: user.id }));
      } finally {
        setRefreshing(false);
      }
    }
  }, [dispatch, user?.id]);

  const toggleTodoCompleted = async (todo: Todo) => {
    try {
      dispatch(optimisticToggle(todo.id));
      await dispatch(toggleTodoComplete(todo));
    } catch {
      if (user?.id) {
        dispatch(fetchTodosByUserId({ userId: user.id }));
      }
    }
  };

  const handleAddTodo = async () => {
    if (!todoText.trim()) {
      Alert.alert('Error', 'Please enter a todo');
      return;
    }
    if (!user?.id) {
      Alert.alert('Error', 'User not found');
      return;
    }

    try {
      setIsAddingTodo(true);
      await dispatch(
        addTodo({
          todo: todoText.trim(),
          completed: false,
          userId: user.id,
        }),
      );
      setTodoText('');
      setModalVisible(false);
      Alert.alert('Success', 'Todo added successfully!');
    } catch {
      Alert.alert('Error', 'Failed to add todo');
    } finally {
      setIsAddingTodo(false);
    }
  };

  const handleDeleteTodo = (todo: Todo) => {
    Alert.alert('Delete Todo', `Delete "${todo.todo}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            dispatch(optimisticDelete(todo.id));
            await dispatch(deleteTodo(todo.id));
          } catch {
            if (user?.id) {
              dispatch(fetchTodosByUserId({ userId: user.id }));
            }
            Alert.alert('Error', 'Failed to delete todo');
          }
        },
      },
    ]);
  };

  const completedCount = todos.filter(t => t.completed).length;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading todos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TodoHeader completedCount={completedCount} totalCount={todos.length} />

      <FlatList
        data={todos}
        renderItem={({ item }) => (
          <TodoItem
            item={item}
            onToggle={toggleTodoCompleted}
            onDelete={handleDeleteTodo}
          />
        )}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={[
          styles.listContent,
          todos.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={EmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      <AddTodoModal
        visible={modalVisible}
        todoText={todoText}
        isAddingTodo={isAddingTodo}
        onClose={() => setModalVisible(false)}
        onCancel={() => {
          setModalVisible(false);
          setTodoText('');
        }}
        onSubmit={handleAddTodo}
        onChangeText={setTodoText}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textMedium,
  },
  listContent: {
    padding: 16,
  },
  listContentEmpty: {
    flex: 1,
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: '300',
  },
});

export default TodoScreen;
