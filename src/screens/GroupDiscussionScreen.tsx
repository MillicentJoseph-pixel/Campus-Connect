import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ref, onValue, update } from 'firebase/database';
import { rtdb, auth } from '../firebaseConfig'; 

const CATEGORIES = ['All', 'Study Pod', 'Hobby Club', 'Intramural Sports'];

export default function GroupDiscussionScreen({ navigation }: any) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Get the current user's ID
  const currentUserId = auth?.currentUser?.uid;

  useEffect(() => {
    const groupsRef = ref(rtdb, 'groups');
    const unsubscribe = onValue(groupsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const fetchedGroups = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        
        fetchedGroups.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setGroups(fetchedGroups);
      } else {
        setGroups([]);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching live groups: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || group.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleShowMembers = (groupName: string, memberNames: string[]) => {
    const formattedList = (memberNames && memberNames.length > 0) 
      ? memberNames.map((name: string) => `• ${name}`).join('\n') 
      : 'No members yet';
    Alert.alert(`${groupName} Members`, formattedList);
  };

  // 👇 The logic that adds a user to the group
  const handleJoinGroup = async (group: any) => {
    if (!currentUserId) {
      Alert.alert("Error", "You must be logged in to join a group.");
      return;
    }

    const userName = auth?.currentUser?.displayName || 'Student';

    try {
      const groupRef = ref(rtdb, `groups/${group.id}`);
      
      const currentMemberIds = group.memberIds || [];
      const currentMemberNames = group.memberNames || [];

      await update(groupRef, {
        memberIds: [...currentMemberIds, currentUserId],
        memberNames: [...currentMemberNames, userName],
        membersCount: (group.membersCount || 0) + 1
      });

      Alert.alert("Success!", `You have joined ${group.name}. You can now view the chat!`);
    } catch (error) {
      console.error("Error joining group: ", error);
      Alert.alert("Error", "Could not join the group at this time.");
    }
  };

  const renderGroupCard = ({ item }: { item: any }) => {
    // 👇 Checks if the current user is in the group's member list
    const isMember = item.memberIds && item.memberIds.includes(currentUserId);

    return (
      <TouchableOpacity
        style={styles.groupCard}
        onPress={() => {
          if (isMember) {
            navigation.navigate('ChatRoom', { groupName: item.name });
          } else {
            Alert.alert("Restricted", "You must join the group to see the chat!");
          }
        }}
        activeOpacity={isMember ? 0.7 : 1}
      >
        <View style={styles.cardHeader}>
          <View style={styles.groupIconPlaceholder}>
            <Text style={styles.groupIconText}>{item.name ? item.name.charAt(0).toUpperCase() : 'G'}</Text>
          </View>
          
          <View style={styles.groupInfo}>
            <Text style={styles.groupName} numberOfLines={1}>{item.name || 'Unnamed Group'}</Text>
            
            <View style={styles.metaRow}>
              <TouchableOpacity onPress={() => handleShowMembers(item.name, item.memberNames)}>
                <Text style={styles.clickableMembersText}>{item.membersCount || 1} members</Text>
              </TouchableOpacity>
              <Text style={styles.groupMeta}> • {item.category || 'General'}</Text>
            </View>
          </View>

          {/* 👇 Shows the join button if they aren't a member! */}
          {isMember ? (
            item.unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.unread}</Text>
              </View>
            )
          ) : (
            <TouchableOpacity 
              style={styles.joinButton} 
              onPress={() => handleJoinGroup(item)}
            >
              <Text style={styles.joinButtonText}>Join</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.latestMessage} numberOfLines={1}>
            <Text style={styles.messagePrefix}>Latest: </Text>
            {isMember ? (item.latestMessage || 'Group created! Say hello.') : 'Join to see messages.'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Discussions</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search groups..."
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.categoriesContainer}>
          <FlatList
            data={CATEGORIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.categoryPill, selectedCategory === item && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(item)}
              >
                <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#007BFF" />
            <Text style={{ marginTop: 10, color: '#888' }}>Loading groups...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredGroups}
            keyExtractor={(item) => item.id}
            renderItem={renderGroupCard}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No groups found. Try a different search or create one!</Text>
            }
          />
        )}

        <TouchableOpacity 
          style={styles.fab} 
          onPress={() => navigation.navigate('CreateStudentGroup')}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f4f9' },
  container: { flex: 1 },
  headerContainer: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  searchInput: { backgroundColor: '#f0f0f5', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 10, fontSize: 16, color: '#333' },
  categoriesContainer: { paddingVertical: 15, paddingHorizontal: 10, backgroundColor: '#f4f4f9' },
  categoryPill: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e0e0e0', marginHorizontal: 5 },
  categoryPillActive: { backgroundColor: '#007BFF' },
  categoryText: { color: '#555', fontWeight: '600', fontSize: 14 },
  categoryTextActive: { color: '#fff' },
  listContainer: { paddingHorizontal: 15, paddingBottom: 80 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#888', fontSize: 16 },
  groupCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  groupIconPlaceholder: { width: 50, height: 50, borderRadius: 12, backgroundColor: '#007BFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  groupIconText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  groupInfo: { flex: 1 },
  groupName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  clickableMembersText: { fontSize: 13, color: '#007BFF', fontWeight: 'bold', textDecorationLine: 'underline' },
  groupMeta: { fontSize: 13, color: '#888', fontWeight: '500' },
  
  // 👇 JOIN BUTTON STYLES
  joinButton: { backgroundColor: '#28a745', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginLeft: 10 },
  joinButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  
  badge: { backgroundColor: '#FF3B30', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginLeft: 10 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: '#f0f0f5', paddingTop: 12 },
  latestMessage: { flex: 1, fontSize: 14, color: '#555', marginRight: 10 },
  messagePrefix: { fontWeight: 'bold', color: '#333' },
  lastActive: { fontSize: 12, color: '#aaa' },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#007BFF', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 5 },
  fabText: { color: '#fff', fontSize: 32, fontWeight: '400', lineHeight: 34, marginTop: Platform.OS === 'ios' ? -2 : 0 },
});