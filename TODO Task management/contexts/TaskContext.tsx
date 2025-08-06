import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Task } from '@/types/task';
import { loadTasks, saveTasks } from '@/utils/storage';

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  refreshTasks: () => Promise<void>;
  addTask: (task: Task) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  getTaskStats: () => { total: number; completed: number };
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshTasks = useCallback(async () => {
    try {
      setLoading(true);
      const loadedTasks = await loadTasks();
      console.log('[DEBUG] TaskContext: Loaded tasks:', loadedTasks.length);
      setTasks(loadedTasks);
    } catch (error) {
      console.error('[ERROR] TaskContext: Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const addTask = useCallback(async (newTask: Task) => {
    try {
      console.log('[DEBUG] TaskContext: Adding task:', newTask.title);
      console.log('[DEBUG] TaskContext: Current tasks count:', tasks.length);
      
      const updatedTasks = [...tasks, newTask];
      console.log('[DEBUG] TaskContext: Updated tasks array:', updatedTasks.length);
      
      await saveTasks(updatedTasks);
      console.log('[DEBUG] TaskContext: Tasks saved to storage');
      
      setTasks(updatedTasks);
      console.log('[DEBUG] TaskContext: State updated, total tasks:', updatedTasks.length);
      
      return true;
    } catch (error) {
      console.error('[ERROR] TaskContext: Failed to add task:', error);
      throw error;
    }
  }, [tasks]);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    try {
      const updatedTasks = tasks.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      );
      await saveTasks(updatedTasks);
      setTasks(updatedTasks);
      console.log('[DEBUG] TaskContext: Updated task:', taskId);
    } catch (error) {
      console.error('[ERROR] TaskContext: Failed to update task:', error);
      throw error;
    }
  }, [tasks]);

  const deleteTask = useCallback(async (taskId: string) => {
    try {
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      await saveTasks(updatedTasks);
      setTasks(updatedTasks);
      console.log('[DEBUG] TaskContext: Deleted task:', taskId);
    } catch (error) {
      console.error('[ERROR] TaskContext: Failed to delete task:', error);
      throw error;
    }
  }, [tasks]);

  const getTaskStats = useCallback(() => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.status === 'Completed').length;
    return { total, completed };
  }, [tasks]);

  useEffect(() => {
    refreshTasks();
  }, []);

  const value: TaskContextType = {
    tasks,
    loading,
    refreshTasks,
    addTask,
    updateTask,
    deleteTask,
    getTaskStats,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}; 