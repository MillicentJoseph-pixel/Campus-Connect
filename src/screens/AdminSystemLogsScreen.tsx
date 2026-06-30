import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any, any>;
};

type LogType = 'info' | 'warning' | 'error';

type SystemLog = {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  type: LogType;
};

// Mock data for system logs
const INITIAL_LOGS: SystemLog[] = [
  { id: 'L1', timestamp: '09:10 AM', action: 'Failed login attempt (x5)', user: 'Unknown IP', type: 'warning' },
  { id: 'L2', timestamp: '09:05 AM', action: 'Deleted reported post', user: 'Admin_Sarah', type: 'info' },
  { id: 'L3', timestamp: '08:45 AM', action: 'Server Memory Usage Spiked > 90%', user: 'SYSTEM', type: 'error' },
  { id: 'L4', timestamp: '08:30 AM', action: 'New user registration', user: 'mkipkorir@student.edu', type: 'info' },
  { id: 'L5', timestamp: '08:15 AM', action: 'Database automated backup completed', user: 'SYSTEM', type: 'info' },
];

export default function AdminSystemLogsScreen({ navigation }: Props) {
  const [logs] = useState<SystemLog[]>(INITIAL_LOGS);

  // --- UI Renderers ---

  const getLogColor = (type: LogType) => {
    switch(type) {
      case 'error': return '#ffebee'; // Light red
      case 'warning': return '#fff8e1'; // Light yellow
      case 'info': default: return '#fff'; // White
    }
  };

  const getLogBorder = (type: LogType) => {
    switch(type) {
      case 'error': return '#f44336';
      case 'warning': return '#ff9800';
      case 'info': default: return '#2196f3';
    }
  };

  const renderLogCard = ({ item }: { item: SystemLog }) => (
    <View style={[styles.logCard, { backgroundColor: getLogColor(item.type), borderLeftColor: getLogBorder(item.type) }]}>
      <View style={styles.logHeader}>
        <Text style={styles.logTimestamp}>{item.timestamp}</Text>
        <Text style={styles.logUser}>{item.user}</Text>
      </View>
      <Text style={styles.logAction}>{item.action}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Usage & Logs</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Live Server Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Live Server Status</Text>
        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>42%</Text>
            <Text style={styles.metricLabel}>CPU Load</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>2.4 GB</Text>
            <Text style={styles.metricLabel}>Memory</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: '#4caf50' }]}>Stable</Text>
            <Text style={styles.metricLabel}>API Status</Text>
          </View>
        </View>
      </View>

      {/* Logs List */}
      <View style={styles.logsSection}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id}
          renderItem={renderLogCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f4f9', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  backButton: { width: 60 },
  backButtonText: { color: '#007BFF', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  
  statsContainer: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginBottom: 15 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metricBox: { alignItems: 'center', flex: 1 },
  metricValue: { fontSize: 20, fontWeight: '900', color: '#333', marginBottom: 4 },
  metricLabel: { fontSize: 12, color: '#888', fontWeight: '600' },

  logsSection: { flex: 1, paddingHorizontal: 15, paddingTop: 15 },
  listContainer: { paddingBottom: 30 },
  logCard: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  logTimestamp: { fontSize: 12, color: '#666', fontWeight: 'bold' },
  logUser: { fontSize: 12, color: '#888', fontStyle: 'italic' },
  logAction: { fontSize: 14, color: '#333', fontWeight: '500' },
});