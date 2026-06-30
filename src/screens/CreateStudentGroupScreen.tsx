import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ref, push, set, serverTimestamp } from 'firebase/database';
import { rtdb, auth } from '../firebaseConfig'; 

type Props = {
  navigation: NativeStackNavigationProp<any, any>; 
};

const CATEGORIES = ['Study Pod', 'Hobby Club', 'Intramural Sports'];

export default function CreateStudentGroupScreen({ navigation }: Props) {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);

  const handleCreateGroup = async () => {
    if (!groupName.trim() || !description.trim()) {
      Alert.alert('Missing Fields', 'Please fill out both the group name and description.');
      return;
    }

    try {
      const newGroupRef = push(ref(rtdb, 'groups'));

      await set(newGroupRef, {
        name: groupName.trim(),
        description: description.trim(),
        category: selectedCategory,
        membersCount: 1,
        // 👇 THIS IS THE MAGIC LINE: It saves the creator as the first member!
        memberIds: [auth?.currentUser?.uid], 
        memberNames: [auth?.currentUser?.displayName || 'Unknown User'], 
        latestMessage: 'Group just created! Say hello.',
        createdAt: serverTimestamp(),
        unread: 0,
        lastActive: 'Just now'
      });

      Alert.alert(
        'Group Created!', 
        `"${groupName}" has been successfully created.`,
        [{ text: 'Awesome', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error("Error adding group: ", error);
      Alert.alert("Error", "Could not create group. Check your connection.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create a Group</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <View style={styles.formSection}>
            <Text style={styles.sectionDescription}>
              Start a new community! Student groups are perfect for organizing study sessions, sharing hobbies, or casual sports.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Group Name <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Late Night Coders, Campus Tennis..."
                placeholderTextColor="#999"
                value={groupName}
                onChangeText={setGroupName}
                maxLength={40}
              />
              <Text style={styles.charCount}>{groupName.length}/40</Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryPill,
                      selectedCategory === cat && styles.categoryPillActive
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text style={[
                      styles.categoryText,
                      selectedCategory === cat && styles.categoryTextActive
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="What is this group about? Who should join?"
                placeholderTextColor="#999"
                value={description}
                onChangeText={setDescription}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={250}
              />
              <Text style={styles.charCount}>{description.length}/250</Text>
            </View>

          </View>

        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[
              styles.submitButton, 
              (!groupName.trim() || !description.trim()) ? styles.submitButtonDisabled : null
            ]} 
            onPress={handleCreateGroup}
          >
            <Text style={styles.submitButtonText}>Create Group</Text>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  backButton: { width: 60 },
  backButtonText: { fontSize: 16, color: '#007BFF', fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#333' },
  container: { flex: 1, backgroundColor: '#f4f4f9' },
  formSection: { padding: 20 },
  sectionDescription: { fontSize: 15, color: '#666', lineHeight: 22, marginBottom: 25 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 8 },
  required: { color: '#e74c3c' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, fontSize: 16, color: '#333' },
  textArea: { minHeight: 120, paddingTop: 15 },
  charCount: { alignSelf: 'flex-end', fontSize: 12, color: '#999', marginTop: 5 },
  categoryScroll: { paddingVertical: 5 },
  categoryPill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', marginRight: 10 },
  categoryPillActive: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  categoryText: { fontSize: 14, color: '#666', fontWeight: '600' },
  categoryTextActive: { color: '#fff' },
  footer: { backgroundColor: '#fff', padding: 20, borderTopWidth: 1, borderColor: '#eee', paddingBottom: Platform.OS === 'ios' ? 30 : 20 },
  submitButton: { backgroundColor: '#007BFF', paddingVertical: 16, borderRadius: 12, alignItems: 'center', shadowColor: '#007BFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  submitButtonDisabled: { backgroundColor: '#a0cbf7', shadowOpacity: 0, elevation: 0 },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});