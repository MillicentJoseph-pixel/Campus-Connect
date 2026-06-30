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

// --- EXISTING POST TYPES & MOCK DATA ---
type ReportedPost = {
  id: string;
  author: string;
  content: string;
  reportReason: string;
  reporterCount: number;
};

const INITIAL_REPORTS: ReportedPost[] = [
  {
    id: 'p1',
    author: 'Trouble Maker',
    content: 'Buy cheap term papers and essays here! 100% guaranteed A+ grades! Click this sketchy link...',
    reportReason: 'Spam / Advertising',
    reporterCount: 4,
  },
  {
    id: 'p2',
    author: 'Angry Student',
    content: 'Prof. Anderson is literally the worst. I hope he loses his job. Totally unfair grader.',
    reportReason: 'Harassment / Hate Speech',
    reporterCount: 2,
  },
  {
    id: 'p3',
    author: 'Confused Freshman',
    content: 'Can someone tell me where the cafeteria is? I am so lost.',
    reportReason: 'Off-topic',
    reporterCount: 1,
  }
];

// --- NEW: GROUP TYPES & MOCK DATA ---
type ReportedGroup = {
  id: string;
  groupName: string;
  creatorName: string;
  reportReason: string;
  reportCount: number;
};

const INITIAL_GROUP_REPORTS: ReportedGroup[] = [
  {
    id: 'g1',
    groupName: 'Free Money Hackzz 💰',
    creatorName: 'SpammyBot99',
    reportReason: 'Spam / Scam Links',
    reportCount: 14,
  },
  {
    id: 'g2',
    groupName: 'CS101 Final Exam Answers',
    creatorName: 'StressedStudent1',
    reportReason: 'Academic Dishonesty',
    reportCount: 5,
  }
];

export default function AdminContentModerationScreen({ navigation }: Props) {
  // Toggle state to switch between viewing posts or groups
  const [activeTab, setActiveTab] = useState<'posts' | 'groups'>('posts');

  // States
  const [reports, setReports] = useState<ReportedPost[]>(INITIAL_REPORTS); // Existing Post State
  const [groupReports, setGroupReports] = useState<ReportedGroup[]>(INITIAL_GROUP_REPORTS); // New Group State

  // --- EXISTING POST MODERATION ACTIONS ---

  const handleDismissReport = (postId: string) => {
    Alert.alert('Dismiss Report', 'Are you sure this post is okay? This will remove it from the moderation queue.', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Dismiss', 
        onPress: () => {
          setReports(reports.filter(r => r.id !== postId));
        }
      }
    ]);
  };

  const handleDeletePost = (postId: string) => {
    Alert.alert('Delete Post', 'This will permanently remove the post from Campus Connect. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: () => {
          setReports(reports.filter(r => r.id !== postId));
        }
      }
    ]);
  };

  // --- NEW GROUP MODERATION ACTIONS ---

  const handleDismissGroupReport = (groupId: string) => {
    Alert.alert('Dismiss Report', 'Are you sure this group is okay? This will remove it from the queue.', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Dismiss', 
        onPress: () => {
          setGroupReports(groupReports.filter(g => g.id !== groupId));
        }
      }
    ]);
  };

  const handleDeleteGroup = (groupId: string, groupName: string) => {
    Alert.alert('Delete Group', `This will permanently remove "${groupName}" and all its members/posts. Continue?`, [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: () => {
          setGroupReports(groupReports.filter(g => g.id !== groupId));
        }
      }
    ]);
  };

  // --- EXISTING POST UI RENDERER ---

  const renderReportCard = ({ item }: { item: ReportedPost }) => (
    <View style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <Text style={styles.authorText}>{item.author}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.reporterCount} Reports</Text>
        </View>
      </View>
      
      <Text style={styles.reasonText}>Reason: <Text style={styles.reasonHighlight}>{item.reportReason}</Text></Text>
      
      <View style={styles.contentBox}>
        <Text style={styles.contentText}>"{item.content}"</Text>
      </View>
      
      <View style={styles.actionContainer}>
        <TouchableOpacity style={[styles.actionBtn, styles.dismissBtn]} onPress={() => handleDismissReport(item.id)}>
          <Text style={[styles.btnText, { color: '#333' }]}>Keep (Dismiss)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDeletePost(item.id)}>
          <Text style={styles.btnText}>Delete Post</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // --- NEW GROUP UI RENDERER ---

  const renderGroupReportCard = ({ item }: { item: ReportedGroup }) => (
    <View style={[styles.reportCard, { borderLeftColor: '#9c27b0' }]}>
      <View style={styles.reportHeader}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={styles.authorText}>{item.groupName}</Text>
          <Text style={{ fontSize: 12, color: '#888' }}>Creator: {item.creatorName}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.reportCount} Reports</Text>
        </View>
      </View>
      
      <Text style={styles.reasonText}>Reason: <Text style={styles.reasonHighlight}>{item.reportReason}</Text></Text>
      
      <View style={styles.actionContainer}>
        <TouchableOpacity style={[styles.actionBtn, styles.dismissBtn]} onPress={() => handleDismissGroupReport(item.id)}>
          <Text style={[styles.btnText, { color: '#333' }]}>Keep (Dismiss)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDeleteGroup(item.id, item.groupName)}>
          <Text style={styles.btnText}>Delete Group</Text>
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
        <Text style={styles.headerTitle}>Content Queue</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.infoBanner}>
        <Text style={styles.infoText}>Review flagged content below. Deletions are permanent.</Text>
      </View>

      {/* NEW: Tab Toggle to switch between Posts and Groups */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'posts' && styles.activeTab]} 
          onPress={() => setActiveTab('posts')}
        >
          <Text style={[styles.tabText, activeTab === 'posts' && styles.activeTabText]}>Flagged Posts</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'groups' && styles.activeTab]} 
          onPress={() => setActiveTab('groups')}
        >
          <Text style={[styles.tabText, activeTab === 'groups' && styles.activeTabText]}>Flagged Groups</Text>
        </TouchableOpacity>
      </View>

      {/* Conditional Rendering of Lists based on Active Tab */}
      {activeTab === 'posts' ? (
        <FlatList
          data={reports}
          keyExtractor={(item) => item.id}
          renderItem={renderReportCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎉</Text>
              <Text style={styles.emptyText}>Post queue is empty! All good here.</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={groupReports}
          keyExtractor={(item) => item.id}
          renderItem={renderGroupReportCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎉</Text>
              <Text style={styles.emptyText}>Group queue is empty! All good here.</Text>
            </View>
          }
        />
      )}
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
  
  infoBanner: { backgroundColor: '#e6f2ff', padding: 12, borderBottomWidth: 1, borderColor: '#cce5ff' },
  infoText: { color: '#0056b3', fontSize: 13, textAlign: 'center' },

  // NEW: Tab toggle styles
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#007BFF',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#888',
  },
  activeTabText: {
    color: '#007BFF',
  },

  listContainer: { padding: 15, paddingBottom: 30 },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800', 
  },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  authorText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  badge: { backgroundColor: '#ffebee', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#d32f2f', fontSize: 12, fontWeight: 'bold' },
  
  reasonText: { fontSize: 14, color: '#666', marginBottom: 10 },
  reasonHighlight: { fontWeight: 'bold', color: '#d32f2f' },
  
  contentBox: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  contentText: { fontSize: 14, color: '#444', fontStyle: 'italic' },
  
  actionContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  dismissBtn: { backgroundColor: '#e2e6ea' },
  deleteBtn: { backgroundColor: '#dc3545' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { color: '#888', fontSize: 16 },
});