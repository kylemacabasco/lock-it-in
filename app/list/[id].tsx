import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TodoList } from '@/types/todo';
import { getLists, saveLists } from '@/utils/storage';
import { checkCompletion, formatTimeRemaining, hasExpired } from '@/utils/time';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function ListDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [list, setList] = useState<TodoList | null>(null);
  const [timeRemaining, setTimeRemaining] = useState('');

  const loadList = async () => {
    const lists = await getLists();
    const found = lists.find(l => l.id === id);
    if (found) {
      setList(found);
      setTimeRemaining(formatTimeRemaining(found.expiresAt));
    }
  };

  useEffect(() => {
    loadList();
    const interval = setInterval(loadList, 1000); // Update every second
    return () => clearInterval(interval);
  }, [id]);

  const toggleItem = async (itemId: string) => {
    if (!list || hasExpired(list.expiresAt)) return;

    const lists = await getLists();
    const updatedLists = lists.map(l => {
      if (l.id === id) {
        return {
          ...l,
          items: l.items.map(item =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        };
      }
      return l;
    });

    await saveLists(updatedLists);
    loadList();
  };

  if (!list) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>List not found</ThemedText>
      </ThemedView>
    );
  }

  const expired = hasExpired(list.expiresAt);
  const allCompleted = checkCompletion(list);
  const completedCount = list.items.filter(i => i.completed).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={styles.backButtonText}>← Back</ThemedText>
        </TouchableOpacity>
        
        <ThemedText type="title">{list.title}</ThemedText>
        
        {!expired ? (
          <ThemedText style={styles.timer}>{timeRemaining}</ThemedText>
        ) : (
          <ThemedView style={[styles.result, allCompleted ? styles.success : styles.failure]}>
            <ThemedText type="subtitle">
              {allCompleted ? '🎉 Success!' : '❌ Incomplete'}
            </ThemedText>
            <ThemedText style={styles.resultText}>
              {allCompleted 
                ? 'You completed all items in 24 hours!' 
                : `You completed ${completedCount} of ${list.items.length} items`}
            </ThemedText>
          </ThemedView>
        )}

        <ThemedView style={styles.progress}>
          <ThemedText style={styles.progressText}>
            {completedCount} / {list.items.length} completed
          </ThemedText>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(completedCount / list.items.length) * 100}%` }
              ]} 
            />
          </View>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.card}>
        {list.items.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.todoItem, index !== 0 && styles.todoItemBorder]}
            onPress={() => toggleItem(item.id)}
            disabled={expired}>
            <View style={[
              styles.checkbox,
              item.completed && styles.checkboxCompleted,
              expired && styles.checkboxDisabled,
            ]}>
              {item.completed && <ThemedText style={styles.checkmark}>✓</ThemedText>}
            </View>
            <ThemedText 
              style={[
                styles.todoText,
                item.completed && styles.todoTextCompleted,
                expired && styles.todoTextDisabled,
              ]}>
              {item.text}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ThemedView>

      {expired && (
        <ThemedView style={styles.lockedMessage}>
          <ThemedText style={styles.lockedText}>
            🔒 This list is locked (24 hours elapsed)
          </ThemedText>
        </ThemedView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  header: { 
    marginBottom: 30,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
  timer: { 
    color: '#111', 
    fontSize: 24, 
    fontWeight: '700', 
    marginTop: 12,
    marginBottom: 16,
  },
  result: { 
    padding: 20, 
    borderRadius: 16, 
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  success: { 
    backgroundColor: '#d1fae5',
  },
  failure: { 
    backgroundColor: '#ff0000',
  },
  resultText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  progress: { 
    marginTop: 8,
    width: '100%',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
    width: '60%',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 2,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '100%',
    maxWidth: 500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
    marginBottom: 20,
  },
  todoItem: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
  },
  todoItemBorder: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d0d0d0',
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkboxDisabled: {
    opacity: 0.5,
  },
  checkmark: { 
    color: '#fff', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  todoText: { 
    flex: 1, 
    fontSize: 16,
    color: '#111',
  },
  todoTextCompleted: { 
    textDecorationLine: 'line-through', 
    color: '#999',
  },
  todoTextDisabled: {
    opacity: 0.7,
  },
  lockedMessage: { 
    padding: 16, 
    backgroundColor: '#fff',
    borderRadius: 16, 
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  lockedText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
});

