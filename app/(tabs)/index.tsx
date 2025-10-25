import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TodoList } from '@/types/todo';
import { getLists, saveLists } from '@/utils/storage';
import { checkCompletion, formatTimeRemaining, hasExpired } from '@/utils/time';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const [activeLists, setActiveLists] = useState<TodoList[]>([]);
  const [completedLists, setCompletedLists] = useState<TodoList[]>([]);

  const loadLists = async () => {
    const lists = await getLists();
    const active: TodoList[] = [];
    const completed: TodoList[] = [];

    lists.forEach(list => {
      if (!hasExpired(list.expiresAt)) {
        active.push(list);
      } else {
        // Lock expired lists
        if (!list.isLocked) {
          list.isLocked = true;
        }
        completed.push(list);
      }
    });

    setActiveLists(active);
    setCompletedLists(completed);
  };

  useFocusEffect(
    useCallback(() => {
      loadLists();
      const interval = setInterval(loadLists, 60000); // Update every minute
      return () => clearInterval(interval);
    }, [])
  );

  const handleDeleteList = async (id: string) => {
    Alert.alert('Delete List', 'Are you sure you want to delete this list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const lists = await getLists();
          await saveLists(lists.filter(l => l.id !== id));
          loadLists();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Lock It In</ThemedText>
        <ThemedText style={styles.subtitle}>
          24-hour commitment tracker
        </ThemedText>
      </ThemedView>

      {/* Main Card Container */}
      <ThemedView style={styles.mainCard}>
        {/* Active Lists */}
        {activeLists.length > 0 && (
          <>
            {activeLists.map((list, index) => {
              const completedCount = list.items.filter(i => i.completed).length;
              const totalCount = list.items.length;
              const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
              
              return (
                <TouchableOpacity
                  key={list.id}
                  style={[styles.listItem, index !== 0 && styles.listItemBorder]}
                  onPress={() => router.push(`/list/${list.id}`)}>
                  <View style={styles.listIcon}>
                    <ThemedText style={styles.iconText}>📝</ThemedText>
                  </View>
                  <View style={styles.listContent}>
                    <ThemedText style={styles.listTitle}>{list.title}</ThemedText>
                    <ThemedText style={styles.listSubtitle}>
                      {completedCount}/{totalCount} items
                    </ThemedText>
                    <ThemedText style={styles.listTime}>
                      {formatTimeRemaining(list.expiresAt)}
                    </ThemedText>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { width: `${percentage}%` }
                        ]} 
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {/* Completed Lists */}
        {completedLists.length > 0 && activeLists.length > 0 && (
          <View style={styles.divider} />
        )}
        
        {completedLists.map((list, index) => {
          const isSuccess = checkCompletion(list);
          const completedCount = list.items.filter(i => i.completed).length;
          const totalCount = list.items.length;
          
          return (
            <TouchableOpacity
              key={list.id}
              style={[
                styles.listItem,
                (index !== 0 || activeLists.length > 0) && styles.listItemBorder
              ]}
              onPress={() => router.push(`/list/${list.id}`)}
              onLongPress={() => handleDeleteList(list.id)}>
              <View style={[
                styles.listIcon,
                isSuccess ? styles.successIcon : styles.failureIcon
              ]}>
                <ThemedText style={styles.iconText}>
                  {isSuccess ? '✓' : '✕'}
                </ThemedText>
              </View>
              <View style={styles.listContent}>
                <ThemedText style={styles.listTitle}>{list.title}</ThemedText>
                <ThemedText style={styles.listSubtitle}>
                  {completedCount}/{totalCount} items
                </ThemedText>
                <ThemedText style={[
                  styles.listResult,
                  isSuccess ? styles.successText : styles.failureText
                ]}>
                  {isSuccess ? 'Completed' : 'Incomplete'}
                </ThemedText>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Empty state when no lists at all */}
        {activeLists.length === 0 && completedLists.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText style={styles.emptyEmoji}>📝</ThemedText>
            <ThemedText style={styles.emptyTitle}>
              No lists yet
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              Create your first list to get started
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>

      {/* Create Button */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => router.push('/create-list')}>
        <ThemedText style={styles.createButtonText}>+ New List</ThemedText>
      </TouchableOpacity>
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
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  mainCard: {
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
  },
  listItem: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
  },
  listItemBorder: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  listIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  successIcon: {
    backgroundColor: '#d1fae5',
  },
  failureIcon: {
    backgroundColor: '#fee2e2',
  },
  iconText: {
    fontSize: 24,
  },
  listContent: {
    flex: 1,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 4,
  },
  listSubtitle: {
    fontSize: 13,
    color: '#999',
    marginBottom: 2,
  },
  listTime: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  listResult: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  successText: {
    color: '#10b981',
  },
  failureText: {
    color: '#ef4444',
  },
  progressBar: {
    height: 3,
    backgroundColor: '#f0f0f0',
    borderRadius: 1.5,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 1.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  emptyState: {
    padding: 60,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  createButton: { 
    backgroundColor: '#000', 
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12, 
    marginTop: 24,
    width: '100%',
    maxWidth: 500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonText: { 
    color: '#fff', 
    textAlign: 'center', 
    fontWeight: '600',
    fontSize: 15,
  },
});
