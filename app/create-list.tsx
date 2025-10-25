import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TodoList } from '@/types/todo';
import { getLists, saveLists } from '@/utils/storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function CreateListScreen() {
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<string[]>(['']);

  const addItem = () => {
    setItems([...items, '']);
  };

  const updateItem = (index: number, text: string) => {
    const newItems = [...items];
    newItems[index] = text;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const createList = async () => {
    const validItems = items.filter(item => item.trim() !== '');
    
    if (validItems.length === 0) {
      Alert.alert('Error', 'Add at least one item to your list');
      return;
    }

    const now = Date.now();
    const newList: TodoList = {
      id: Date.now().toString(),
      title: title.trim() || 'My List',
      items: validItems.map(text => ({
        id: Math.random().toString(),
        text,
        completed: false,
      })),
      createdAt: now,
      expiresAt: now + (24 * 60 * 60 * 1000), // 24 hours
      isLocked: false,
    };

    const lists = await getLists();
    await saveLists([...lists, newList]);
    
    Alert.alert(
      '🔒 Locked In!',
      'You have 24 hours to complete this list. No edits allowed!',
      [{ text: 'Let\'s Go!', onPress: () => router.replace('/') }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={styles.backButtonText}>← Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title">Create New List</ThemedText>
        <ThemedText style={styles.subtitle}>
          Lock in your commitment for 24 hours
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedView style={styles.inputSection}>
          <ThemedText style={styles.label}>List Title</ThemedText>
          <TextInput
            style={styles.titleInput}
            placeholder="My Todo List"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#999"
          />
        </ThemedView>

        <View style={styles.divider} />

        <ThemedView style={styles.inputSection}>
          <ThemedText style={styles.label}>Items</ThemedText>
          
          {items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemNumber}>
                <ThemedText style={styles.itemNumberText}>{index + 1}</ThemedText>
              </View>
              <TextInput
                style={styles.itemInput}
                placeholder={`Item ${index + 1}`}
                value={item}
                onChangeText={(text) => updateItem(index, text)}
                placeholderTextColor="#999"
              />
              {items.length > 1 && (
                <TouchableOpacity 
                  onPress={() => removeItem(index)}
                  style={styles.removeButton}>
                  <ThemedText style={styles.removeButtonText}>✕</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          ))}

          <TouchableOpacity style={styles.addButton} onPress={addItem}>
            <ThemedText style={styles.addButtonText}>+ Add Item</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <View style={styles.divider} />

        <ThemedView style={styles.warningSection}>
          <ThemedText style={styles.warningIcon}>⚠️</ThemedText>
          <ThemedText style={styles.warningText}>
            Once locked, you cannot edit or add items. You have 24 hours to complete all tasks!
          </ThemedText>
        </ThemedView>
      </ThemedView>

      <TouchableOpacity style={styles.lockButton} onPress={createList}>
        <ThemedText style={styles.lockButtonText}>🔒 Lock It In!</ThemedText>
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
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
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
  },
  inputSection: {
    padding: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#fafafa',
  },
  itemRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12,
  },
  itemNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemNumberText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  itemInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#111',
    backgroundColor: '#fafafa',
  },
  removeButton: { 
    marginLeft: 8,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: { 
    fontSize: 20, 
    color: '#ef4444',
  },
  addButton: { 
    padding: 14, 
    borderRadius: 12, 
    borderWidth: 2, 
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    marginTop: 8,
    alignItems: 'center',
  },
  addButtonText: { 
    color: '#666', 
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  warningSection: {
    padding: 20,
    backgroundColor: '#fffbeb',
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  warningText: { 
    flex: 1,
    color: '#92400e',
    fontSize: 13,
    lineHeight: 20,
  },
  lockButton: { 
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
  lockButtonText: { 
    color: '#fff', 
    textAlign: 'center', 
    fontWeight: '600',
    fontSize: 16,
  },
});
