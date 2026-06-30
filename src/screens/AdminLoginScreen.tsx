import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App'; 

// --- FIREBASE IMPORTS ---
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
// ------------------------------

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminLogin'>;
};

export default function AdminLoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Define your official admin email here!
  const ADMIN_EMAIL = 'admin@campusconnect.com';

  const handleAdminLogin = async () => {
    if (email.trim() === '' || password.trim() === '') {
      Alert.alert('Hold up!', 'Please enter both your admin email and password.');
      return;
    }

    // Security Check: Only allow the designated admin email to use this screen
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      Alert.alert('Access Denied', 'This login portal is restricted to administrators only.');
      return;
    }

    setIsLoading(true);
    try {
      // Authenticate with Firebase
      await signInWithEmailAndPassword(auth, email.trim(), password);
      
      // If successful, send them to the Admin Dashboard (not the student Home screen)
      navigation.replace('AdminDashboard'); 
    } catch (error: any) {
      console.error('Admin login error:', error);
      Alert.alert('Login Failed', 'Incorrect admin credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back to Student Login</Text>
        </TouchableOpacity>

        <View style={styles.headerContainer}>
          <Text style={styles.title}>Admin Portal</Text>
          <Text style={styles.subtitle}>Manage users, posts, and campus alerts.</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Admin Email</Text>
          <TextInput
            style={styles.input}
            placeholder="admin@campusconnect.com"
            placeholderTextColor="#888"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter admin password"
            placeholderTextColor="#888"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity 
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]} 
            onPress={handleAdminLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Login to Dashboard</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1a1a2e' }, // Darker theme for the admin side
  container: { flex: 1, paddingHorizontal: 20, justifyContent: 'center' },
  backButton: { position: 'absolute', top: 20, left: 20, zIndex: 10 },
  backButtonText: { color: '#007BFF', fontSize: 16, fontWeight: '600' },
  headerContainer: { marginBottom: 40, marginTop: 60 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#a0a0b5' },
  formContainer: { backgroundColor: '#252542', padding: 25, borderRadius: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8 },
  label: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: '#1a1a2e', color: '#fff', borderRadius: 10, padding: 15, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: '#3a3a5c' },
  loginButton: { backgroundColor: '#007BFF', paddingVertical: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  loginButtonDisabled: { backgroundColor: '#004a99' },
  loginButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
});