import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CreditCard as Edit3, Trash2, Save, Calendar, Clock, Flag, Tag } from 'lucide-react-native';
import { Task } from '@/types/task';
import { useTasks } from '@/contexts/TaskContext';

export default function TaskDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { tasks, updateTask, deleteTask: deleteTaskFromContext } = useTasks();
  const [task, setTask] = useState<Task | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState<Task | null>(null);

  useEffect(() => {
    loadTaskDetails();
  }, [id, tasks]);

  const loadTaskDetails = () => {
    const foundTask = tasks.find(t => t.id === id);
    if (foundTask) {
      setTask(foundTask);
      setEditedTask(foundTask);
    }
  };

  const handleSave = async () => {
    if (!editedTask || !editedTask.title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    try {
      await updateTask(editedTask.id, editedTask);
      setTask(editedTask);
      setIsEditing(false);
      Alert.alert('Success', 'Task updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: confirmDelete }
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      await deleteTaskFromContext(id as string);
      
      Alert.alert('Success', 'Task deleted successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete task');
    }
  };

  const toggleStatus = async () => {
    if (!task) return;
    
    const newStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
    const updatedTask = { ...task, status: newStatus };
    
    try {
      await updateTask(task.id, updatedTask);
      setTask(updatedTask);
      setEditedTask(updatedTask);
    } catch (error) {
      Alert.alert('Error', 'Failed to update task status');
    }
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

  if (!task || !editedTask) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Task Details</Text>
        <View style={styles.headerActions}>
          {isEditing ? (
            <TouchableOpacity onPress={handleSave} style={styles.actionButton}>
              <Save size={20} color="#6366F1" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.actionButton}>
              <Edit3 size={20} color="#6366F1" />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Trash2 size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.statusContainer}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              { backgroundColor: task.status === 'Completed' ? '#10B981' : '#F59E0B' }
            ]}
            onPress={toggleStatus}
          >
            <Text style={styles.statusButtonText}>
              {task.status === 'Completed' ? 'Mark as Todo' : 'Mark as Completed'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Title</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={editedTask.title}
              onChangeText={(text) => setEditedTask({ ...editedTask, title: text })}
              placeholder="Task title"
            />
          ) : (
            <Text style={styles.taskTitle}>{task.title}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Description</Text>
          {isEditing ? (
            <TextInput
              style={[styles.input, styles.textArea]}
              value={editedTask.description}
              onChangeText={(text) => setEditedTask({ ...editedTask, description: text })}
              placeholder="Task description"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          ) : (
            <Text style={styles.taskDescription}>{task.description || 'No description'}</Text>
          )}
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.sectionLabel}>
              <Tag size={16} color="#64748b" /> Category
            </Text>
            {isEditing ? (
              <View style={styles.optionContainer}>
                {(['Personal', 'Work', 'Shopping'] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.option,
                      editedTask.category === cat && { backgroundColor: getCategoryColor(cat) }
                    ]}
                    onPress={() => setEditedTask({ ...editedTask, category: cat })}
                  >
                    <Text style={[
                      styles.optionText,
                      editedTask.category === cat && { color: '#ffffff' }
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.badge}>
                <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(task.category) }]} />
                <Text style={styles.badgeText}>{task.category}</Text>
              </View>
            )}
          </View>

          <View style={[styles.section, { flex: 1, marginLeft: 10 }]}>
            <Text style={styles.sectionLabel}>
              <Flag size={16} color="#64748b" /> Priority
            </Text>
            {isEditing ? (
              <View style={styles.optionContainer}>
                {(['High', 'Medium', 'Low'] as const).map((pri) => (
                  <TouchableOpacity
                    key={pri}
                    style={[
                      styles.option,
                      editedTask.priority === pri && { backgroundColor: getPriorityColor(pri) }
                    ]}
                    onPress={() => setEditedTask({ ...editedTask, priority: pri })}
                  >
                    <Text style={[
                      styles.optionText,
                      editedTask.priority === pri && { color: '#ffffff' }
                    ]}>
                      {pri}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={[styles.badge, { backgroundColor: getPriorityColor(task.priority) }]}>
                <Text style={[styles.badgeText, { color: '#ffffff' }]}>{task.priority}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.sectionLabel}>
              <Calendar size={16} color="#64748b" /> Due Date
            </Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={editedTask.dueDate}
                onChangeText={(text) => setEditedTask({ ...editedTask, dueDate: text })}
                placeholder="YYYY-MM-DD"
              />
            ) : (
              <Text style={styles.sectionValue}>{new Date(task.dueDate).toLocaleDateString()}</Text>
            )}
          </View>

          <View style={[styles.section, { flex: 1, marginLeft: 10 }]}>
            <Text style={styles.sectionLabel}>
              <Clock size={16} color="#64748b" /> Due Time
            </Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={editedTask.dueTime}
                onChangeText={(text) => setEditedTask({ ...editedTask, dueTime: text })}
                placeholder="HH:MM"
              />
            ) : (
              <Text style={styles.sectionValue}>{task.dueTime}</Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Status</Text>
          <View style={[styles.badge, { backgroundColor: task.status === 'Completed' ? '#10B981' : '#F59E0B' }]}>
            <Text style={[styles.badgeText, { color: '#ffffff' }]}>{task.status}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Created</Text>
          <Text style={styles.sectionValue}>
            {new Date(task.createdAt).toLocaleDateString()} at {new Date(task.createdAt).toLocaleTimeString()}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statusContainer: {
    marginBottom: 20,
  },
  statusButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statusButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  sectionValue: {
    fontSize: 16,
    color: '#1e293b',
  },
  taskTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  taskDescription: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 24,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  optionContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  optionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e293b',
  },
  row: {
    flexDirection: 'row',
  },
});