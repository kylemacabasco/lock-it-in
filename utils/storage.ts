import { TodoList } from '@/types/todo';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@lock_it_in_lists';

/**
 * Save the list of todo lists to AsyncStorage
 */
export const saveLists = async (lists: TodoList[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
  } catch (error) {
    console.error('Error saving lists:', error);
    throw error;
  }
};

/**
 * Get all todo lists from AsyncStorage
 */
export const getLists = async (): Promise<TodoList[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading lists:', error);
    return [];
  }
};

/**
 * Clear all todo lists from AsyncStorage (useful for testing/debugging)
 */
export const clearAllLists = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing lists:', error);
    throw error;
  }
};

