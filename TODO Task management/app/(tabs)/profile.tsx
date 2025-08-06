import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import {
  User as UserIcon,
  Edit3,
  Save,
  X,
  Camera,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { User as UserType } from '@/types/task';
import { saveUser, loadUser } from '@/utils/storage';
import { useTasks } from '@/contexts/TaskContext';
import { useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen() {
  const { getTaskStats } = useTasks();
  const [user, setUser] = useState<UserType>({ name: '', email: '', photo: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<UserType>({ name: '', email: '', photo: '' });
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0 });

  useFocusEffect(
    useCallback(() => {
      loadUserData();
      updateTaskStats();
    }, [getTaskStats])
  );

  const updateTaskStats = () => {
    const stats = getTaskStats();
    setTaskStats(stats);
  };

  const loadUserData = async () => {
    try {
      const storedUser = await loadUser();
      if (storedUser) {
        setUser(storedUser);
        setEditedUser(storedUser);
      } else {
        const name = await AsyncStorage.getItem('userName') || 'John Doe';
        const email = await AsyncStorage.getItem('userEmail') || 'user@example.com';
        const photo = await AsyncStorage.getItem('userPhoto') || '';
        const userData = { name, email, photo };
        setUser(userData);
        setEditedUser(userData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSave = async () => {
    if (!editedUser.name.trim() || !editedUser.email.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await saveUser(editedUser);
      await AsyncStorage.setItem('userName', editedUser.name);
      await AsyncStorage.setItem('userEmail', editedUser.email);
      await AsyncStorage.setItem('userPhoto', editedUser.photo || '');
      setUser(editedUser);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Camera roll permissions are required');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setEditedUser({ ...editedUser, photo: uri });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity
            onPress={isEditing ? handleCancel : () => setIsEditing(true)}
            style={styles.editButton}
          >
            {isEditing ? <X size={20} color="#64748b" /> : <Edit3 size={20} color="#6366F1" />}
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.profileSection}>
          <TouchableOpacity style={styles.avatar} onPress={isEditing ? pickImage : undefined}>
            {editedUser.photo ? (
              <Image source={{ uri: editedUser.photo }} style={styles.avatarImage} />
            ) : (
              <UserIcon size={40} color="#6366F1" />
            )}
            {isEditing && (
              <View style={styles.cameraOverlay}>
                <Camera size={16} color="#ffffff" />
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={editedUser.name}
                onChangeText={(text) => setEditedUser({ ...editedUser, name: text })}
                placeholder="Enter your full name"
              />
            ) : (
              <Text style={styles.displayText}>{user.name}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={editedUser.email}
                onChangeText={(text) => setEditedUser({ ...editedUser, email: text })}
                placeholder="Enter your email"
                keyboardType="email-address"
              />
            ) : (
              <Text style={styles.displayText}>{user.email}</Text>
            )}
          </View>

          {/* Save Button */}
          {isEditing && (
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Save size={16} color="#ffffff" />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Task Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Account Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{taskStats.completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{taskStats.total}</Text>
              <Text style={styles.statLabel}>Total Tasks</Text>
            </View>
          </View>
        </View>

        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Info</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Member Since</Text>
            <Text style={styles.infoValue}>Today</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Account Type</Text>
            <Text style={styles.infoValue}>Free</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollView: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1e293b' },
  editButton: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 3,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    elevation: 4,
  },
  avatar: {
    width: 100,
    height: 100,
    backgroundColor: '#e2e8f0',
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 12,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#6366F1',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#1e293b' },
  userEmail: { fontSize: 16, color: '#64748b' },
  form: { paddingHorizontal: 24, paddingBottom: 16 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#374151' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    fontSize: 16,
  },
  displayText: { fontSize: 16, color: '#1e293b', paddingVertical: 8 },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsSection: { paddingHorizontal: 24, marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#1e293b' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#6366F1' },
  statLabel: { fontSize: 14, color: '#64748b', marginTop: 4 },
  section: { paddingHorizontal: 24, marginTop: 24 },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
  },
  infoLabel: { fontSize: 15, color: '#64748b' },
  infoValue: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
});
