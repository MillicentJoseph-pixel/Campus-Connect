import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App'; 

// This tells the screen to expect data (name, bio) passed from the Directory
type Props = {
  route: RouteProp<RootStackParamList, 'PublicProfile'>;
};

export default function PublicProfileScreen({ route }: Props) {
  // Extract the specific user's data that was tapped
  const { name, bio } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* We use a simple initial letter as a placeholder avatar */}
        <View style={styles.placeholderImage}>
          <Text style={styles.initialText}>{name.charAt(0)}</Text>
        </View>

        <Text style={styles.name}>{name}</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.bioTitle}>About {name}</Text>
        <Text style={styles.bio}>{bio}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f9', padding: 20, alignItems: 'center' },
  card: { width: '100%', backgroundColor: '#fff', padding: 25, borderRadius: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, marginTop: 20 },
  placeholderImage: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#007BFF', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  initialText: { color: '#fff', fontSize: 40, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  divider: { width: '100%', height: 1, backgroundColor: '#eee', marginBottom: 15 },
  bioTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', alignSelf: 'flex-start', marginBottom: 8 },
  bio: { fontSize: 16, color: '#666', alignSelf: 'flex-start', lineHeight: 22 },
});