import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, User } from '@/types/task';

const TASKS_KEY = 'TASKS_DATA';
const USER_KEY = 'USER_DATA';

export const saveTasks = async (tasks: Task[]) => {
  try {
    console.log('[DEBUG] Starting to save tasks:', tasks.length);
    const tasksJson = JSON.stringify(tasks);
    console.log('[DEBUG] JSON stringified, length:', tasksJson.length);
    
    // Add timeout protection
    const savePromise = AsyncStorage.setItem(TASKS_KEY, tasksJson);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Storage timeout')), 5000)
    );
    
    await Promise.race([savePromise, timeoutPromise]);
    console.log('[DEBUG] Saved tasks successfully:', tasks.length);
  } catch (e) {
    console.error('[ERROR] Failed to save tasks:', e);
    throw e;
  }
};

export const loadTasks = async (): Promise<Task[]> => {
  try {
    const tasks = await AsyncStorage.getItem(TASKS_KEY);
    const parsedTasks = tasks ? JSON.parse(tasks) : [];
    console.log('[DEBUG] Loaded tasks:', parsedTasks.length);
    return parsedTasks;
  } catch (e) {
    console.error('[ERROR] Failed to load tasks:', e);
    return [];
  }
};

export const saveUser = async (user: User) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user', e);
  }
};

export const loadUser = async (): Promise<User | null> => {
  try {
    const user = await AsyncStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (e) {
    console.error('Failed to load user', e);
    return null;
  }
};

export const clearStorage = async () => {
  try {
    await AsyncStorage.clear();
  } catch (e) {
    console.error('Failed to clear storage', e);
  }
};
