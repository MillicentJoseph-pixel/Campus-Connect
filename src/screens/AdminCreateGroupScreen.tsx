import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { Ionicons } from '@expo/vector-icons';

// --- FIREBASE IMPORTS ---
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // Make sure this path is correct!
// ------------------------------

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminCreateGroup'>;
};

export default function AdminCreateGroupScreen({ navigation }: Props) {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateGroup = async () => {
    if (!groupName.trim() || !description.trim()) {
      Alert.alert('Missing Info', 'Please provide both a group name and a description.');
      return;
    }

    setIsLoading(true);

    try {
      // Create the group document in Firestore
      await addDoc(collection(db, 'groups'), {
        name: groupName.trim(),
        description: description.trim(),
        isOfficial: true, // 👈 THIS IS THE MAGIC FLAG!
        memberCount: 0,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success!', `The official group "${groupName}" has been created.`);
      navigation.goBack(); // Send the admin back to the dashboard
      
    } catch (error) {
      console.error('Error creating group:', error);
      Alert.alert('Error', 'Could not create the group. Check your database connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#007BFF" />
        <Text style={styles.backText}>Dashboard</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={50} color="#FFD700" />
        <Text style={styles.title}>Create Official Group</Text>
        <Text style={styles.subtitle}>These groups will get a verified badge and be pinned for all students.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Group Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Class of 2026, Computer Science Dept"
          placeholderTextColor="#888"
          value={groupName}
          onChangeText={setGroupName}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="What is this group about?"
          placeholderTextColor="#888"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity 
          style={[styles.createButton, isLoading && styles.disabledButton]} 
          onPress={handleCreateGroup}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createButtonText}>Publish Group</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 },
  backText: { color: '#007BFF', fontSize: 16, marginLeft: 5, fontWeight: '600' },
  header: { alignItems: 'center', marginBottom: 30 },
  title: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginTop: 10 },
  subtitle: { color: '#a0a0b5', fontSize: 14, textAlign: 'center', marginTop: 5, paddingHorizontal: 20 },
  form: { backgroundColor: '#252542', padding: 20, borderRadius: 15 },
  label: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: '#1a1a2e', color: '#fff', borderRadius: 10, padding: 15, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: '#3a3a5c' },
  textArea: { height: 100, textAlignVertical: 'top' },
  createButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, alignItems: 'center' },
  disabledButton: { backgroundColor: '#a68f00' },
  createButtonText: { color: '#1a1a2e', fontSize: 18, fontWeight: 'bold' }
});