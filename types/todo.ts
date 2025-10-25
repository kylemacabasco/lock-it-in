export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TodoList {
  id: string;
  title: string;
  items: TodoItem[];
  createdAt: number; // timestamp
  expiresAt: number; // timestamp (createdAt + 24 hours)
  isLocked: boolean;
}

