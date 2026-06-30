import React, { useState, useEffect } from 'react'; // 👈 1. Added useState and useEffect
import { View, ActivityIndicator } from 'react-native'; // 👈 2. Added View and ActivityIndicator for loading screen
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

// Added Tab Navigation & Icons
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// --- ADDED FIREBASE IMPORTS ---
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/firebaseConfig'; // Adjust this path if your firebaseConfig is somewhere else!
// ------------------------------

// IMPORT ALL YOUR SCREENS
import LoginScreen from './src/screens/LoginScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DirectoryScreen from './src/screens/DirectoryScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import GroupDiscussionScreen from './src/screens/GroupDiscussionScreen';
import ChatRoomScreen from './src/screens/ChatRoomScreen';
import ResourceSharingScreen from './src/screens/ResourceUploader';
import PublicProfileScreen from './src/screens/PublicProfileScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SearchScreen from './src/screens/SearchScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen'; // 👈 NEW: Imported the AdminLoginScreen
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import AdminManageAccountsScreen from './src/screens/AdminManageAccountsScreen';
import AdminContentModerationScreen from './src/screens/AdminContentModerationScreen';
import AdminSystemLogsScreen from './src/screens/AdminSystemLogsScreen';
import AdminSystemBackupsScreen from './src/screens/AdminSystemBackupsScreen';
import AdminCreateGroupScreen from './src/screens/AdminCreateGroupScreen';
import CreateStudentGroupScreen from './src/screens/CreateStudentGroupScreen'; // adjust path as needed

// Defined the Tab types
export type TabParamList = {
  HomeTab: undefined;
  DirectoryTab: undefined;
  MessagesTab: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Registration: undefined;
  Home: undefined;
  Profile: undefined;
  Directory: undefined;
  Messages: undefined;
  GroupDiscussion: undefined; 
  ChatRoom: { userName: string }; 
  ResourceSharing: { courseId: string; courseName?: string }; 
  PublicProfile: { name: string; bio: string }; 
  Notifications: undefined;
  Search: undefined;
  AdminLogin: undefined; // 👈 NEW: Added AdminLogin to your stack types
  AdminDashboard: undefined;
  AdminManageAccounts: undefined;
  AdminContentModeration: undefined;
  AdminSystemLogs: undefined;
  AdminSystemBackups: undefined;
  AdminCreateGroup: undefined; 
  CreateStudentGroup: undefined; // 👈 NEW: Added this line
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Added Safe Area Insets to MainTabs
function MainTabs() {
  const insets = useSafeAreaInsets(); // Grabs the height of your phone's bottom buttons

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'DirectoryTab') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'MessagesTab') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007BFF', // Campus Connect Blue
        tabBarInactiveTintColor: 'gray',
        headerShown: false, // Prevents a double-header at the top of your screen
        tabBarStyle: { 
          paddingBottom: insets.bottom + 10, 
          height: 60 + insets.bottom 
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="DirectoryTab" component={DirectoryScreen} options={{ title: 'Directory' }} />
      <Tab.Screen name="MessagesTab" component={MessagesScreen} options={{ title: 'Messages' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  // 👇 NEW: State to track if we are checking the VIP list, and where to send them
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState<'Login' | 'Home'>('Login');

  useEffect(() => {
    // The "Bouncer" checking the VIP list
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is logged in! Send them straight to Home
        setInitialRoute('Home');
      } else {
        // No user found, send them to Login
        setInitialRoute('Login');
      }
      // Stop the loading spinner
      setIsLoading(false);
    });

    return unsubscribe; // Cleanup listener when app closes
  }, []);

  // Show a loading spinner while Firebase figures out if they are logged in
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {/* 👇 Set initialRouteName to dynamically use the state we just calculated */}
        <Stack.Navigator initialRouteName={initialRoute}>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Registration" component={RegistrationScreen} options={{ headerShown: false }} />
          
          {/* Replaced the single HomeScreen with MainTabs */}
          <Stack.Screen name="Home" component={MainTabs} options={{ headerShown: false }} />
          
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
          <Stack.Screen name="Directory" component={DirectoryScreen} options={{ title: 'Campus Directory' }} />
          <Stack.Screen name="Messages" component={MessagesScreen} options={{ title: 'Messages' }} />
          <Stack.Screen name="GroupDiscussion" component={GroupDiscussionScreen} options={{ title: 'Group Discussions' }} />
          
          <Stack.Screen 
            name="ChatRoom" 
            component={ChatRoomScreen} 
            options={({ route }) => ({ title: route.params.userName })} 
          />

          <Stack.Screen 
            name="ResourceSharing" 
            component={ResourceSharingScreen} 
            options={({ route }) => ({ 
              title: route.params.courseName || 'Course Resources' 
            })} 
          />

          <Stack.Screen 
            name="PublicProfile" 
            component={PublicProfileScreen} 
            options={({ route }) => ({ 
              title: `${route.params.name}'s Profile` 
            })} 
          />

          <Stack.Screen 
            name="Notifications" 
            component={NotificationsScreen} 
            options={{ title: 'Notifications' }} 
          />

          <Stack.Screen 
            name="Search" 
            component={SearchScreen} 
            options={{ title: 'Search' }} 
          />

          {/* 👇 NEW: Registered the AdminLogin screen */}
          <Stack.Screen 
            name="AdminLogin" 
            component={AdminLoginScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminDashboard" 
            component={AdminDashboardScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminManageAccounts" 
            component={AdminManageAccountsScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminContentModeration" 
            component={AdminContentModerationScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminSystemLogs" 
            component={AdminSystemLogsScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminSystemBackups" 
            component={AdminSystemBackupsScreen} 
            options={{ headerShown: false }} 
          />

          <Stack.Screen 
            name="AdminCreateGroup" 
            component={AdminCreateGroupScreen} 
            options={{ headerShown: false }} 
          />
          
          <Stack.Screen 
            name="CreateStudentGroup" 
            component={CreateStudentGroupScreen} 
            options={{ headerShown: false }} // We built a custom header in the screen itself
          />

        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}