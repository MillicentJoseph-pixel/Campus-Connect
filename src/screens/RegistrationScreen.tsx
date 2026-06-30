import React, { useState } from 'react';
import { COLORS } from '../theme';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App'; 

// --- FIREBASE IMPORTS ---
import { createUserWithEmailAndPassword } from 'firebase/auth';
// 👇 1. NEW: Added rtdb to the import from your config
import { auth, rtdb } from '../firebaseConfig'; 
// 👇 2. NEW: Imported the Realtime Database functions we need
import { ref, set } from 'firebase/database'; 
// ------------------------------

const ALLOWED_DOMAINS = [
  'students.uonbi.ac.ke', // UoN students
  'uonbi.ac.ke',          // UoN staff
  'kca.ac.ke',            // KCA University
  'students.kcau.ac.ke',  // KCA students
  'strathmore.edu',       // Strathmore
  'student.jkuat.ac.ke',  // JKUAT
  'ku.ac.ke'              // Kenyatta University
];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Registration'>;
};

export default function RegistrationScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // ---------------------------------------------------------
    // 🛠️ DEVELOPER BACKDOOR: INSTANT TEST ACCOUNT APPROVAL
    // ---------------------------------------------------------
    if (email.trim().toLowerCase() === 'test@admin.com') {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        Alert.alert('Test Account Created', 'Bypassed security rules for developer testing.', [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]);
      }, 500); // Super fast loading for you!
      return; 
    }
    // ---------------------------------------------------------

    // Standard user validation below:
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Missing Info', 'Please fill out all fields to create an account.');
      return;
    }

    const emailParts = email.trim().toLowerCase().split('@');
    const domain = emailParts.length === 2 ? emailParts[1] : '';

    if (!ALLOWED_DOMAINS.includes(domain)) {
      Alert.alert(
        'University Not Supported', 
        `We currently only accept emails from supported universities (e.g., @students.uonbi.ac.ke or @kca.ac.ke).`
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Your passwords do not match. Please try again.');
      return;
    }

    setIsLoading(true);

    try {
      // 👇 3. NEW: We capture the result in a variable called userCredential
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;
      
      // 👇 4. NEW: Save the user's profile to the Realtime Database!
      // We create a folder for them using their unique user.uid
      await set(ref(rtdb, 'users/' + user.uid), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        universityDomain: domain,
        role: 'student',               // Set a default role
        createdAt: new Date().toISOString() // Save exactly when they joined
      });
      
      Alert.alert(
        'Account Created!', 
        'Welcome to Campus Connect. Please log in with your new account.',
        [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]
      );
    } catch (error: any) {
      console.error('Registration error:', error);
      Alert.alert('Registration Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Create an account using your university email.</Text>

          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <TextInput
            style={styles.input}
            placeholder="University Email Address"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true} 
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor="#999"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true} 
            autoCapitalize="none"
          />

          <TouchableOpacity 
            style={[styles.button, isLoading && styles.buttonDisabled]} 
            onPress={handleRegister}
            disabled={isLoading} 
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Already have an account? Log In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center' },
  formContainer: { paddingHorizontal: 32, paddingVertical: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#007BFF', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 30 },
  input: { backgroundColor: '#f8f9fa', paddingVertical: 15, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1, borderColor: '#e9ecef', marginBottom: 15, fontSize: 16, color: '#333' },
  button: { backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 10, marginBottom: 25, justifyContent: 'center', elevation: 2, shadowColor: '#007BFF', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 },
  buttonDisabled: { backgroundColor: '#80bdff', elevation: 0, shadowOpacity: 0 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  linkText: { color: '#007BFF', textAlign: 'center', fontSize: 16, fontWeight: '600' },
});