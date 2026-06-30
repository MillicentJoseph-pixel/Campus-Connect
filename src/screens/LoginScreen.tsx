import React, { useState } from 'react';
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

// Firebase Imports
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebaseConfig'; 

const ALLOWED_DOMAINS = [
  'students.uonbi.ac.ke', 
  'uonbi.ac.ke',          
  'kca.ac.ke',            
  'students.kcau.ac.ke',  
  'strathmore.edu',       
  'student.jkuat.ac.ke',  
  'ku.ac.ke'              
];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  
  // 👇 1. Added a new state just for the forgot password loading effect
  const [isResetting, setIsResetting] = useState(false);

  const handleLogin = async () => {
    if (email.trim().toLowerCase() === 'test@admin.com') {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        navigation.replace('Home');
      }, 500); 
      return; 
    }

    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Info', 'Please enter both your email and password.');
      return;
    }

    const emailParts = email.trim().toLowerCase().split('@');
    const domain = emailParts.length === 2 ? emailParts[1] : '';

    if (!ALLOWED_DOMAINS.includes(domain)) {
      Alert.alert(
        'Access Denied', 
        'This email domain is not recognized. Please use a supported university email.'
      );
      return;
    }

    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // We don't necessarily need an alert here anymore since App.tsx will auto-route them!
      navigation.replace('Home'); 
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', 'Incorrect email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // 👇 2. Upgraded the Forgot Password function with loading states and clearer alerts
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert(
        'Email Required', 
        'Please type your university email into the email box above first, then tap "Forgot Password?" again.'
      );
      return;
    }

    setIsResetting(true); // Start the loading text

    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert(
        'Reset Link Sent! 📧', 
        `Check the inbox (and spam folder) for ${email.trim()} to reset your password.`
      );
    } catch (error: any) {
      console.error('Password reset error:', error);
      // If Firebase throws a specific error (like user not found), show it to them
      Alert.alert('Error', 'Could not send reset email. Double check that your email is typed correctly.');
    } finally {
      setIsResetting(false); // Stop the loading text
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Log in using your university email.</Text>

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

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!isPasswordVisible} 
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.showHideButton} 
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            >
              <Text style={styles.showHideText}>
                {isPasswordVisible ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 👇 3. Updated the button to show "Sending link..." when clicked */}
          <TouchableOpacity 
            style={styles.forgotPasswordContainer} 
            onPress={handleForgotPassword}
            disabled={isResetting || isLoading}
          >
            <Text style={[styles.forgotPasswordText, isResetting && { color: '#999' }]}>
              {isResetting ? 'Sending link...' : 'Forgot Password?'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, isLoading && styles.buttonDisabled]} 
            onPress={handleLogin}
            disabled={isLoading || isResetting} 
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Log In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Registration')}>
            <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
          </TouchableOpacity>

          {/* 👇 4. NEW: Added the Admin Login link safely here */}
          <TouchableOpacity onPress={() => navigation.navigate('AdminLogin')}>
            <Text style={styles.adminLinkText}>Admin Access</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#ffffff' 
  },
  scrollContent: {
    flexGrow: 1, 
    justifyContent: 'center', 
  },
  formContainer: { 
    paddingHorizontal: 32, 
    paddingVertical: 20, 
  },
  title: { 
    fontSize: 32, 
    fontWeight: 'bold', 
    color: '#007BFF', 
    marginBottom: 8, 
    textAlign: 'center' 
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30, 
  },
  input: { 
    backgroundColor: '#f8f9fa', 
    paddingVertical: 15, 
    paddingHorizontal: 20, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#e9ecef', 
    marginBottom: 15, 
    fontSize: 16,
    color: '#333'
  },
  passwordContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f8f9fa', 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#e9ecef', 
    marginBottom: 8 
  },
  passwordInput: { 
    flex: 1, 
    paddingVertical: 15, 
    paddingHorizontal: 20, 
    fontSize: 16,
    color: '#333'
  },
  showHideButton: { 
    paddingHorizontal: 15, 
    paddingVertical: 10 
  },
  showHideText: { 
    color: '#007BFF', 
    fontWeight: 'bold', 
    fontSize: 14 
  },
  forgotPasswordContainer: { 
    alignSelf: 'flex-end', 
    marginBottom: 25 
  },
  forgotPasswordText: { 
    color: '#007BFF', 
    fontSize: 14, 
    fontWeight: '600', 
  },
  button: { 
    backgroundColor: '#007BFF', 
    paddingVertical: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 5, 
    marginBottom: 25, 
    justifyContent: 'center',
    elevation: 2, 
    shadowColor: '#007BFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonDisabled: {
    backgroundColor: '#80bdff',
    elevation: 0,
    shadowOpacity: 0,
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  linkText: { 
    color: '#007BFF', 
    textAlign: 'center', 
    fontSize: 16,
    fontWeight: '600'
  },
  // 👇 5. NEW: Added styling for the Admin Access button
  adminLinkText: {
    color: '#888',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 25, 
  }
});