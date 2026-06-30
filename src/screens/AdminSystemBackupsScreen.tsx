import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Platform,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any, any>;
};

type BackupRecord = {
  id: string;
  date: string;
  size: string;
  type: 'Automated' | 'Manual';
  status: 'Success' | 'Failed';
};

const INITIAL_BACKUPS: BackupRecord[] = [
  { id: 'b1', date: 'Mar 24, 2026 - 02:00 AM', size: '245 MB', type: 'Automated', status: 'Success' },
  { id: 'b2', date: 'Mar 23, 2026 - 02:00 AM', size: '242 MB', type: 'Automated', status: 'Success' },
  { id: 'b3', date: 'Mar 22, 2026 - 11:45 PM', size: '240 MB', type: 'Manual', status: 'Success' },
  { id: 'b4', date: 'Mar 22, 2026 - 02:00 AM', size: '0 MB', type: 'Automated', status: 'Failed' },
  { id: 'b5', date: 'Mar 21, 2026 - 02:00 AM', size: '238 MB', type: 'Automated', status: 'Success' },
];

export default function AdminSystemBackupsScreen({ navigation }: Props) {
  const [backups, setBackups] = useState<BackupRecord[]>(INITIAL_BACKUPS);
  const [isBackingUp, setIsBackingUp] = useState(false);

  const triggerManualBackup = () => {
    setIsBackingUp(true);
    // Simulate a backup process taking 2 seconds
    setTimeout(() => {
      const newBackup: BackupRecord = {
        id: Math.random().toString(),
        date: 'Just Now',
        size: '248 MB',
        type: 'Manual',
        status: 'Success'
      };
      setBackups([newBackup, ...backups]);
      setIsBackingUp(false);
      Alert.alert('Backup Successful', 'A manual system backup has been completed securely.');
    }, 2000);
  };

  const confirmRestore = (date: string) => {
    Alert.alert(
      'Restore System?',
      `Are you sure you want to restore the database to the state it was in on ${date}? This will overwrite current data.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes, Restore', style: 'destructive', onPress: () => Alert.alert('Notice', 'Restore process initiated.') }
      ]
    );
  };

  const renderBackupCard = ({ item }: { item: BackupRecord }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.backupDate}>{item.date}</Text>
        <Text style={[styles.statusBadge, item.status === 'Success' ? styles.statusSuccess : styles.statusFailed]}>
          {item.status}
        </Text>
      </View>
      
      <View style={styles.cardBody}>
        <Text style={styles.detailText}>Type: <Text style={styles.detailValue}>{item.type}</Text></Text>
        <Text style={styles.detailText}>Size: <Text style={styles.detailValue}>{item.size}</Text></Text>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity 
          style={styles.restoreBtn}
          onPress={() => confirmRestore(item.date)}
          disabled={item.status === 'Failed'}
        >
          <Text style={[styles.restoreBtnText, item.status === 'Failed' && { color: '#ccc' }]}>
            ↻ Restore
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.downloadBtn}>
          <Text style={styles.downloadBtnText}>↓ Download</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Backups</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Main Content */}
      <View style={styles.container}>
        
        {/* Trigger Backup Button */}
        <TouchableOpacity 
          style={[styles.mainActionBtn, isBackingUp && styles.mainActionBtnDisabled]}
          onPress={triggerManualBackup}
          disabled={isBackingUp}
        >
          <Text style={styles.mainActionBtnText}>
            {isBackingUp ? 'Creating Backup...' : '💾 Trigger Manual Backup'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Backup History</Text>
        
        <FlatList
          data={backups}
          keyExtractor={(item) => item.id}
          renderItem={renderBackupCard}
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
  
  container: { flex: 1, padding: 15 },
  
  mainActionBtn: {
    backgroundColor: '#007BFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mainActionBtnDisabled: { backgroundColor: '#80bdff' },
  mainActionBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  listContainer: { paddingBottom: 30 },
  
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  backupDate: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: 'bold', overflow: 'hidden' },
  statusSuccess: { backgroundColor: '#e8fce8', color: '#2e7d32' },
  statusFailed: { backgroundColor: '#ffebee', color: '#c62828' },
  
  cardBody: { flexDirection: 'row', gap: 20, marginBottom: 15 },
  detailText: { fontSize: 13, color: '#666' },
  detailValue: { fontWeight: '600', color: '#333' },
  
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#eee', paddingTop: 12, gap: 15 },
  restoreBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, backgroundColor: '#fff0f0', borderRadius: 8 },
  restoreBtnText: { color: '#d32f2f', fontWeight: 'bold' },
  downloadBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, backgroundColor: '#f0f8ff', borderRadius: 8 },
  downloadBtnText: { color: '#007BFF', fontWeight: 'bold' },
});