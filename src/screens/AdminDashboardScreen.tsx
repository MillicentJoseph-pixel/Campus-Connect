import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any, any>; 
};

export default function AdminDashboardScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Control Panel</Text>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Requirement 2: Monitor system usage (Dashboard Overview) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>1,248</Text>
              <Text style={styles.statLabel}>Active Users</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>45</Text>
              <Text style={styles.statLabel}>Pending Approvals</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Flagged Posts</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>99.9%</Text>
              <Text style={styles.statLabel}>Server Uptime</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Administration Functions</Text>
          
          {/* Requirement 1: Approve or deactivate accounts */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminManageAccounts')}
          >
            <View style={styles.actionIconContainer}>
              <Text style={styles.actionIcon}>👥</Text>
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Manage Accounts</Text>
              <Text style={styles.actionDescription}>Approve new students or deactivate policy violators.</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Requirement 3: Remove inappropriate content */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminContentModeration')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#ffe5e5' }]}>
              <Text style={styles.actionIcon}>🛡️</Text>
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Content Moderation</Text>
              <Text style={styles.actionDescription}>Review flagged posts, comments, and remove inappropriate content.</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Requirement 2 (Detailed): Monitor system usage */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminSystemLogs')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#e5f6ff' }]}>
              <Text style={styles.actionIcon}>📊</Text>
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>System Usage & Logs</Text>
              <Text style={styles.actionDescription}>View detailed traffic metrics and user activity logs.</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Added: Create Official Group */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('AdminCreateGroup')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#f3e5f5' }]}>
              <Text style={styles.actionIcon}>➕</Text>
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Create Official Group</Text>
              <Text style={styles.actionDescription}>Establish new official groups for organizations or communities.</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          {/* Requirement 4: Manage system backups */}
          <TouchableOpacity 
            style={styles.actionButton}
            // 👇 THIS NOW NAVIGATES TO YOUR NEW BACKUPS SCREEN 👇
            onPress={() => navigation.navigate('AdminSystemBackups')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#e8fce8' }]}>
              <Text style={styles.actionIcon}>💾</Text>
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>System Backups</Text>
              <Text style={styles.actionDescription}>Trigger manual database backups and view restore points.</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#fff', 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#007BFF',
  },
  container: { 
    flex: 1, 
    backgroundColor: '#f4f4f9' 
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#007BFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  actionDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  arrow: {
    fontSize: 24,
    color: '#ccc',
    marginLeft: 10,
  },
});