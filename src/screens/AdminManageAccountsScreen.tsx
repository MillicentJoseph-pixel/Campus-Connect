import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Alert,
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any, any>;
};

type UserStatus = 'Pending' | 'Active' | 'Deactivated';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: UserStatus;
};

// Mock data to demonstrate the functionality
const INITIAL_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice.j@student.edu', role: 'Student', status: 'Pending' },
  { id: '2', name: 'Mark Kipkorir', email: 'mkipkorir@student.edu', role: 'Student', status: 'Pending' },
  { id: '3', name: 'Prof. Anderson', email: 'anderson@faculty.edu', role: 'Faculty', status: 'Active' },
  { id: '4', name: 'Sarah Jenkins', email: 'sjenkins@student.edu', role: 'Student', status: 'Active' },
  { id: '5', name: 'Trouble Maker', email: 'tmaker@student.edu', role: 'Student', status: 'Deactivated' },
];

export default function AdminManageAccountsScreen({ navigation }: Props) {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [activeTab, setActiveTab] = useState<UserStatus>('Pending');

  // Filter users based on the currently selected tab
  const filteredUsers = users.filter(user => user.status === activeTab);

  // --- Admin Actions ---

  const handleApprove = (userId: string) => {
    Alert.alert('Approve User', 'Are you sure you want to approve this account?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Approve', 
        onPress: () => {
          setUsers(users.map(u => u.id === userId ? { ...u, status: 'Active' } : u));
        }
      }
    ]);
  };

  const handleDeactivate = (userId: string) => {
    Alert.alert('Deactivate User', 'This will prevent the user from logging in. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Deactivate', 
        style: 'destructive',
        onPress: () => {
          setUsers(users.map(u => u.id === userId ? { ...u, status: 'Deactivated' } : u));
        }
      }
    ]);
  };

  const handleReactivate = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, status: 'Active' } : u));
  };

  // --- UI Renderers ---

  const renderUserCard = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userDetail}>{item.role} • {item.email}</Text>
      </View>
      
      <View style={styles.actionContainer}>
        {item.status === 'Pending' && (
          <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]} onPress={() => handleApprove(item.id)}>
            <Text style={styles.btnText}>Approve</Text>
          </TouchableOpacity>
        )}

        {item.status === 'Active' && (
          <TouchableOpacity style={[styles.actionBtn, styles.deactivateBtn]} onPress={() => handleDeactivate(item.id)}>
            <Text style={styles.btnText}>Deactivate</Text>
          </TouchableOpacity>
        )}

        {item.status === 'Deactivated' && (
          <TouchableOpacity style={[styles.actionBtn, styles.reactivateBtn]} onPress={() => handleReactivate(item.id)}>
            <Text style={[styles.btnText, { color: '#333' }]}>Reactivate</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Accounts</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.tabContainer}>
        {(['Pending', 'Active', 'Deactivated'] as UserStatus[]).map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderUserCard}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No users found in this category.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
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
  
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#007BFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  activeTabText: {
    color: '#007BFF',
  },

  listContainer: { padding: 15, paddingBottom: 30 },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  userInfo: { flex: 1, paddingRight: 10 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  userDetail: { fontSize: 13, color: '#666' },
  
  actionContainer: { justifyContent: 'center' },
  actionBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, minWidth: 90, alignItems: 'center' },
  approveBtn: { backgroundColor: '#28a745' },
  deactivateBtn: { backgroundColor: '#dc3545' },
  reactivateBtn: { backgroundColor: '#e2e6ea', borderWidth: 1, borderColor: '#dae0e5' },
  btnText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
});