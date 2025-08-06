import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar, Clock, Flag, Tag } from 'lucide-react-native';
import { Task } from '@/types/task';
import { useTasks } from '@/contexts/TaskContext';
// Simple ID generation function
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export default function AddTaskScreen() {
  const router = useRouter();
  const { addTask } = useTasks();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'Personal' | 'Work' | 'Shopping'>('Personal');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState('12:00');
  const [reminder, setReminder] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['Personal', 'Work', 'Shopping'] as const;
  const priorities = ['High', 'Medium', 'Low'] as const;

  const handleSaveTask = async () => {
    if (isSubmitting) {
      return;
    }
    
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a task title.');
      return;
    }

    if (title.trim().length < 2) {
      Alert.alert('Validation Error', 'Task title must be at least 2 characters long.');
      return;
    }

    setIsSubmitting(true);
    
    // Add timeout protection
    const timeoutId = setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert('Error', 'Task creation timed out. Please try again.');
    }, 10000); // 10 second timeout

    try {
      const newTask: Task = {
        id: generateId(),
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status: 'Todo',
        dueDate,
        dueTime,
        createdAt: new Date().toISOString(),
        reminder,
      };

      await addTask(newTask);
      
      setTitle('');
      setDescription('');
      setCategory('Personal');
      setPriority('Medium');
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('12:00');
      setReminder(false);

      Alert.alert('Success', 'Task created successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('[ERROR] Saving task via context:', error);
      
      // Fallback: Try direct storage save
      try {
        const { loadTasks, saveTasks } = await import('@/utils/storage');
        const currentTasks = await loadTasks();
        const updatedTasks = [...currentTasks, newTask];
        await saveTasks(updatedTasks);
        
        Alert.alert('Success', 'Task created successfully (fallback)!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } catch (fallbackError) {
        console.error('[ERROR] Fallback save also failed:', fallbackError);
        Alert.alert('Error', `Failed to save the task: ${error}`);
      }
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Personal':
        return '#10B981';
      case 'Work':
        return '#F59E0B';
      case 'Shopping':
        return '#EF4444';
      default:
        return '#6366F1';
    }
  };

  const getPriorityColor = (pri: string) => {
    switch (pri) {
      case 'High':
        return '#EF4444';
      case 'Medium':
        return '#F59E0B';
      case 'Low':
        return '#10B981';
      default:
        return '#6366F1';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Add New Task</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter task title"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            <Tag size={16} /> Category
          </Text>
          <View style={styles.optionContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.optionButton,
                  category === cat && { backgroundColor: getCategoryColor(cat) },
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.optionText,
                    category === cat && { color: 'white' },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            <Flag size={16} /> Priority
          </Text>
          <View style={styles.optionContainer}>
            {priorities.map((pri) => (
              <TouchableOpacity
                key={pri}
                style={[
                  styles.optionButton,
                  priority === pri && { backgroundColor: getPriorityColor(pri) },
                ]}
                onPress={() => setPriority(pri)}
              >
                <Text
                  style={[
                    styles.optionText,
                    priority === pri && { color: 'white' },
                  ]}
                >
                  {pri}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>
              <Calendar size={16} /> Due Date
            </Text>
            <TextInput
              style={styles.input}
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>
              <Clock size={16} /> Due Time
            </Text>
            <TextInput
              style={styles.input}
              value={dueTime}
              onChangeText={setDueTime}
              placeholder="HH:MM"
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.reminderToggle}
          onPress={() => setReminder(!reminder)}
        >
          <View style={[styles.checkbox, reminder && styles.checkboxActive]}>
            {reminder && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.reminderText}>Set Reminder</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.saveButton, isSubmitting && { opacity: 0.6 }]} 
          onPress={handleSaveTask}
          activeOpacity={0.8}
          disabled={isSubmitting}
        >
          <Text style={styles.saveButtonText}>
            {isSubmitting ? 'Creating...' : 'Create Task'}
          </Text>
        </TouchableOpacity>


      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scrollContent: { padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, color: '#1e293b' },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#334155' },
  input: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    fontSize: 16,
  },
  textArea: { height: 100 },
  optionContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  optionButton: {
    flex: 1,
    marginHorizontal: 4,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  optionText: { fontSize: 14, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  reminderToggle: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  checkmark: { color: '#fff', fontWeight: 'bold' },
  reminderText: { fontSize: 16, color: '#334155' },
  saveButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
