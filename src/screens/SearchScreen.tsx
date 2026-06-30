import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

type SearchCategory = 'all' | 'users' | 'posts' | 'resources' | 'messages';

type SearchResult = {
  id: string;
  type: 'users' | 'posts' | 'resources' | 'messages';
  title: string;
  subtitle: string;
};

// Dummy data covering all your required search types
const MOCK_DATA: SearchResult[] = [
  { id: '1', type: 'users', title: 'Sarah Jenkins', subtitle: 'Psychology Major | Class of 2027' },
  { id: '2', type: 'users', title: 'Prof. Anderson', subtitle: 'Computer Science Department' },
  { id: '3', type: 'posts', title: 'CS301 Midterm Study Guide', subtitle: 'Does anyone have the notes for chapter 4?' },
  { id: '4', type: 'posts', title: 'Physics II Group', subtitle: 'We are meeting at the library tonight.' },
  { id: '5', type: 'resources', title: 'Intro to Psychology.pdf', subtitle: 'Course: PSYCH101' },
  { id: '6', type: 'resources', title: 'Data Structures Cheatsheet.docx', subtitle: 'Course: CS301' },
  { id: '7', type: 'messages', title: 'Mark Kipkorir', subtitle: 'Are we still on for the project meeting tomorrow?' },
];

export default function SearchScreen({ navigation }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchCategory>('all');

  // Filter the data based on the active tab AND the search text
  const filteredResults = MOCK_DATA.filter(item => {
    const matchesTab = activeTab === 'all' || item.type === activeTab;
    const matchesQuery = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesTab && matchesQuery;
  });

  const handleResultPress = (item: SearchResult) => {
    // Route the user to the correct screen based on what they clicked!
    if (item.type === 'users') {
      navigation.navigate('PublicProfile', { name: item.title, bio: item.subtitle });
    } else if (item.type === 'messages') {
      navigation.navigate('ChatRoom', { userName: item.title });
    } else if (item.type === 'resources') {
      navigation.navigate('ResourceSharing', { courseId: 'search_result', courseName: item.subtitle });
    } else if (item.type === 'posts') {
      navigation.navigate('Home'); 
    }
  };

  const renderTab = (tabName: SearchCategory, label: string) => (
    <TouchableOpacity 
      style={[styles.tab, activeTab === tabName && styles.activeTab]}
      onPress={() => setActiveTab(tabName)}
    >
      <Text style={[styles.tabText, activeTab === tabName && styles.activeTabText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const getIconForType = (type: string) => {
    switch (type) {
      case 'users': return '👤';
      case 'posts': return '📝';
      case 'resources': return '📁';
      case 'messages': return '💬';
      default: return '📄';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search Campus Connect..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={styles.clearIcon}>✖️</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsWrapper}>
        <FlatList 
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { id: 'all', label: 'All' },
            { id: 'users', label: 'Users' },
            { id: 'posts', label: 'Posts' },
            { id: 'resources', label: 'Materials' },
            { id: 'messages', label: 'Messages' },
          ]}
          keyExtractor={item => item.id}
          renderItem={({ item }) => renderTab(item.id as SearchCategory, item.label)}
          contentContainerStyle={styles.tabsContainer}
        />
      </View>

      {/* Results List */}
      <FlatList
        data={filteredResults}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {searchQuery ? "No results found for your search." : "Type above to start searching."}
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.resultCard} onPress={() => handleResultPress(item)}>
            <View style={styles.iconContainer}>
              <Text style={styles.iconText}>{getIconForType(item.type)}</Text>
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.resultTitle}>{item.title}</Text>
              <Text style={styles.resultSubtitle} numberOfLines={1}>{item.subtitle}</Text>
            </View>
            <Text style={styles.arrowIcon}>›</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f4f9' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 15,
    paddingHorizontal: 15,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ddd',
    height: 50,
  },
  searchIcon: { fontSize: 18, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#333' },
  clearIcon: { fontSize: 16, color: '#888', padding: 5 },
  tabsWrapper: { backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 10 },
  tabsContainer: { paddingHorizontal: 15, gap: 10 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#f0f0f5' },
  activeTab: { backgroundColor: '#007BFF' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#555' },
  activeTabText: { color: '#fff' },
  listContainer: { padding: 15 },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: { fontSize: 18 },
  textContainer: { flex: 1 },
  resultTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  resultSubtitle: { fontSize: 14, color: '#666' },
  arrowIcon: { fontSize: 24, color: '#ccc', marginLeft: 10 },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
});