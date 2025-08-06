import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  Moon,
  Globe,
  Shield,
  CircleHelp as HelpCircle,
  Star,
  LogOut,
  ChevronRight,
  Trash2,
} from 'lucide-react-native';
import { clearStorage } from '../../utils/storage';

export default function SettingsScreen() {
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: confirmLogout },
    ]);
  };

  const confirmLogout = async () => {
    try {
      await clearStorage();
      router.replace('/welcome');
    } catch (error) {
      Alert.alert('Error', 'Failed to logout');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your tasks and data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Data', style: 'destructive', onPress: confirmClearData },
      ]
    );
  };

  const confirmClearData = async () => {
    try {
      await clearStorage();
      Alert.alert('Success', 'All data has been cleared', [
        { text: 'OK', onPress: () => router.replace('/welcome') },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to clear data');
    }
  };

  const SettingsItem = ({
    icon,
    title,
    subtitle,
    onPress,
    showChevron = true,
    textColor = '#1e293b',
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress: () => void;
    showChevron?: boolean;
    textColor?: string;
  }) => (
    <TouchableOpacity style={styles.settingsItem} onPress={onPress}>
      <View style={styles.settingsItemLeft}>
        <View style={styles.iconContainer}>{icon}</View>
        <View style={styles.settingsItemText}>
          <Text style={[styles.settingsItemTitle, { color: textColor }]}>{title}</Text>
          {subtitle && <Text style={styles.settingsItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {showChevron && <ChevronRight size={20} color="#94a3b8" />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Customize your app experience</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <SettingsItem
            icon={<Bell size={20} color="#6366F1" />}
            title="Notifications"
            subtitle="Manage task reminders and alerts"
            onPress={() => Alert.alert('Info', 'Notification settings coming soon!')}
          />
          <SettingsItem
            icon={<Moon size={20} color="#6366F1" />}
            title="Dark Mode"
            subtitle="Switch between light and dark themes"
            onPress={() => Alert.alert('Info', 'Dark mode coming soon!')}
          />
          <SettingsItem
            icon={<Globe size={20} color="#6366F1" />}
            title="Language"
            subtitle="English"
            onPress={() => Alert.alert('Info', 'Language settings coming soon!')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account & Privacy</Text>
          <SettingsItem
            icon={<Shield size={20} color="#6366F1" />}
            title="Privacy Settings"
            subtitle="Manage your data and privacy"
            onPress={() => Alert.alert('Info', 'Privacy settings coming soon!')}
          />
          <SettingsItem
            icon={<Trash2 size={20} color="#F59E0B" />}
            title="Clear All Data"
            subtitle="Delete all tasks and reset app"
            onPress={handleClearData}
            textColor="#F59E0B"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <SettingsItem
            icon={<HelpCircle size={20} color="#6366F1" />}
            title="Help & Support"
            subtitle="Get help and contact support"
            onPress={() =>
              Alert.alert('Help', 'For support, please contact us at support@todoapp.com')
            }
          />
          <SettingsItem
            icon={<Star size={20} color="#6366F1" />}
            title="Rate App"
            subtitle="Share your feedback"
            onPress={() => Alert.alert('Thank you!', 'We appreciate your feedback!')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <SettingsItem
            icon={<LogOut size={20} color="#EF4444" />}
            title="Logout"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            textColor="#EF4444"
            showChevron={false}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>TodoApp v1.0.0</Text>
          <Text style={styles.footerSubtext}>Made with ❤️ for productivity</Text>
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 15,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  settingsItemText: {
    flex: 1,
  },
  settingsItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingsItemSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
