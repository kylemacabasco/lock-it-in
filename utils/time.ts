import { TodoList } from '@/types/todo';

/**
 * Format the time remaining until expiration in a human-readable format
 * @param expiresAt - The timestamp when the list expires
 * @returns A formatted string like "23h 45m remaining" or "Expired"
 */
export const formatTimeRemaining = (expiresAt: number): string => {
  const now = Date.now();
  const diff = expiresAt - now;
  
  if (diff <= 0) {
    return 'Expired';
  }
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds}s remaining`;
  } else {
    return `${seconds}s remaining`;
  }
};

/**
 * Check if a todo list has expired (24 hours have passed)
 * @param expiresAt - The timestamp when the list expires
 * @returns true if the list has expired, false otherwise
 */
export const hasExpired = (expiresAt: number): boolean => {
  return Date.now() >= expiresAt;
};

/**
 * Check if all items in a todo list are completed
 * @param list - The todo list to check
 * @returns true if all items are completed, false otherwise
 */
export const checkCompletion = (list: TodoList): boolean => {
  if (list.items.length === 0) {
    return false;
  }
  return list.items.every(item => item.completed);
};

/**
 * Calculate the expiration timestamp (24 hours from now)
 * @param createdAt - The timestamp when the list was created
 * @returns The timestamp when the list will expire
 */
export const calculateExpiryTime = (createdAt: number): number => {
  return createdAt + (24 * 60 * 60 * 1000); // 24 hours in milliseconds
};

/**
 * Get the completion percentage of a todo list
 * @param list - The todo list to check
 * @returns A number between 0 and 100 representing the percentage
 */
export const getCompletionPercentage = (list: TodoList): number => {
  if (list.items.length === 0) {
    return 0;
  }
  const completedCount = list.items.filter(item => item.completed).length;
  return Math.round((completedCount / list.items.length) * 100);
};

