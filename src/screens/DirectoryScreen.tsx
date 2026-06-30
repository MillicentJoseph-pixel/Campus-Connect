import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

// Mock data: A list of fake students currently "registered"
const STUDENTS = [
  { id: '1', name: 'Alice Johnson', bio: 'Computer Science major. I love building mobile apps and drinking coffee!' },
  { id: '2', name: 'Bob Smith', bio: 'Business student. Always looking for the next big startup idea.' },
  { id: '3', name: 'Charlie Brown', bio: 'Mechanical Engineering. Just here to make new friends and study.' },
];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Directory'>;
};

export default function DirectoryScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <FlatList
        data={STUDENTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.userCard}
            // Navigate to the PublicProfile and pass the user's data!
            onPress={() => navigation.navigate('PublicProfile', { name: item.name, bio: item.bio })}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
            </View>
            <Text style={styles.userName}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f9', padding: 15 },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#28a745', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  userName: { fontSize: 18, fontWeight: '600', color: '#333' },
});