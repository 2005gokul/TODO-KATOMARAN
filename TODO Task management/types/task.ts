// types/task.ts

export type Task = {
  id: string;
  title: string;
  description?: string;
  category?: 'Personal' | 'Work' | 'Shopping';
  priority?: 'High' | 'Medium' | 'Low';
  status: 'Todo' | 'Pending' | 'Completed';
  dueDate?: string;
  dueTime?: string;
  createdAt?: string;
  reminder?: boolean;
};

export type User = {
  name: string;
  email: string;
  photo?: string;
};

