import { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, SafeAreaView, RefreshControl, Alert, AppState
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Search, Calendar, Star, Pencil, Trash2 } from 'lucide-react-native';
import { Task } from '../../types/task';
import { useTasks } from '@/contexts/TaskContext';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function HomeScreen() {
  const router = useRouter();
  const { tasks, loading, refreshTasks, deleteTask: deleteTaskFromContext } = useTasks();
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState('User');
  const [refreshing, setRefreshing] = useState(false);

  // ✅ Load data on screen focus
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          await refreshTasks();
          const storedName = await AsyncStorage.getItem('userName');
          setUserName(storedName || 'User');
        } catch (error) {
          console.error('[ERROR] Loading data on focus:', error);
        }
      };

      loadData();
    }, [])
  );

  // ✅ Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await refreshTasks();
    setRefreshing(false);
  };

  // ✅ Listen for app state changes (when app comes back to foreground)
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: string) => {
      if (nextAppState === 'active') {
        await refreshTasks();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  const deleteTask = async (id: string) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTaskFromContext(id);
        }
      }
    ]);
  };

  const filteredTasks = tasks.filter(task =>
    searchQuery === '' ||
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.category?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const todayTasks = filteredTasks.filter(task => {
    const today = new Date().toDateString();
    const taskDate = task.dueDate ? new Date(task.dueDate).toDateString() : '';
    return today === taskDate;
  });

  const tasksByCategory = {
    Personal: filteredTasks.filter(task => task.category === 'Personal'),
    Work: filteredTasks.filter(task => task.category === 'Work'),
    Shopping: filteredTasks.filter(task => task.category === 'Shopping'),
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Personal': return '#10B981';
      case 'Work': return '#F59E0B';
      case 'Shopping': return '#EF4444';
      default: return '#6366F1';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return '#EF4444';
      case 'Medium': return '#F59E0B';
      case 'Low': return '#10B981';
      default: return '#6366F1';
    }
  };

  const renderTaskCard = (task: Task) => (
    <TouchableOpacity
      key={task.id}
      style={styles.taskCard}
      onPress={() => router.push(`/task-details?id=${task.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.taskHeader}>
        <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(task.category || '') }]} />
        <Text style={styles.taskTitle}>{task.title}</Text>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority || '') }]}>
          <Text style={styles.priorityText}>{task.priority}</Text>
        </View>
      </View>

      <Text style={styles.taskDescription} numberOfLines={2}>
        {task.description}
      </Text>

      <View style={styles.taskFooter}>
        <View style={styles.dueDateContainer}>
          <Calendar size={14} color="#64748b" />
          <Text style={styles.dueDate}>
            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Due Date'}
          </Text>
        </View>
        <Text style={[styles.status, { color: task.status === 'Completed' ? '#10B981' : '#F59E0B' }]}>
          {task.status}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={() => router.push(`/edit-task?id=${task.id}`)} style={styles.iconButton}>
          <Pencil size={18} color="#4b5563" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteTask(task.id)} style={styles.iconButton}>
          <Trash2 size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Good day, {userName}!</Text>
          <Text style={styles.subtitle}>Manage your tasks efficiently</Text>
        </View>



        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search size={20} color="#64748b" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search tasks..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {todayTasks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Tasks</Text>
              <Star size={20} color="#F59E0B" />
            </View>
            {todayTasks.map(renderTaskCard)}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          {Object.entries(tasksByCategory).map(([category, categoryTasks]) => (
            <View key={category} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryTitleContainer}>
                  <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(category) }]} />
                  <Text style={styles.categoryTitle}>{category}</Text>
                </View>
                <Text style={styles.taskCount}>{categoryTasks.length} tasks</Text>
              </View>

              {categoryTasks.length === 0 ? (
                <Text style={styles.emptyCategoryText}>No tasks in this category</Text>
              ) : (
                <>
                  {categoryTasks.slice(0, 3).map(renderTaskCard)}
                  {categoryTasks.length > 3 && (
                    <TouchableOpacity style={styles.viewAllButton}>
                      <Text style={styles.viewAllText}>View all {categoryTasks.length} tasks</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          ))}
        </View>

        {filteredTasks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No tasks found</Text>
            <Text style={styles.emptyStateSubtitle}>Tap the + button to create your first task</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollView: { paddingHorizontal: 20 },
  header: { marginTop: 20 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1e293b' },
  subtitle: { fontSize: 16, color: '#64748b', marginTop: 4 },
  searchContainer: { marginTop: 20 },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1e293b',
  },
  section: { marginTop: 30 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: '#1e293b' },
  taskCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  taskDescription: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 8,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDate: {
    fontSize: 13,
    color: '#64748b',
    marginLeft: 4,
  },
  status: {
    fontSize: 13,
    fontWeight: '500',
  },
  categorySection: { marginBottom: 16 },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryTitleContainer: { flexDirection: 'row', alignItems: 'center' },
  categoryTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  taskCount: { fontSize: 14, color: '#64748b' },
  emptyCategoryText: { color: '#94a3b8', fontStyle: 'italic' },
  viewAllButton: { marginTop: 4 },
  viewAllText: { color: '#6366F1', fontSize: 13 },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateTitle: { fontSize: 18, fontWeight: '600', color: '#1e293b' },
  emptyStateSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  iconButton: {
    marginLeft: 12,
    padding: 4,
  },
});

