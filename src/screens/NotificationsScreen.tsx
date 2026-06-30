import React, { useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

// Define the 4 types of notifications you requested
type NotificationType = 'message' | 'reply' | 'upload' | 'group_invite';

type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  isRead: boolean;
  // This stores the ID or name needed to navigate when clicked
  targetData: string; 
};

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: '1',
    type: 'message',
    title: 'New Message',
    body: 'Sarah Jenkins sent you a direct message.',
    time: '2 mins ago',
    isRead: false,
    targetData: 'Sarah Jenkins'
  },
  {
    id: '2',
    type: 'reply',
    title: 'New Reply',
    body: 'Prof. Anderson replied to your post about the CS301 syllabus.',
    time: '1 hour ago',
    isRead: false,
    targetData: 'post_123' 
  },
  {
    id: '3',
    type: 'upload',
    title: 'Material Uploaded',
    body: 'A new PDF was uploaded to the Physics II study group.',
    time: '3 hours ago',
    isRead: true,
    targetData: 'Physics II Resources'
  },
  {
    id: '4',
    type: 'group_invite',
    title: 'Group Invitation',
    body: 'You have been invited to join "Hackathon 2026 Team".',
    time: '1 day ago',
    isRead: true,
    targetData: 'Hackathon 2026 Team'
  }
];

export default function NotificationsScreen({ navigation }: Props) {
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  // Helper to pick the right icon based on the notification type
  const getIconForType = (type: NotificationType) => {
    switch (type) {
      case 'message': return '💬';
      case 'reply': return '↩️';
      case 'upload': return '📁';
      case 'group_invite': return '🤝';
      default: return '🔔';
    }
  };

  const handlePressNotification = (item: AppNotification) => {
    // 1. Mark as read
    setNotifications(prev => 
      prev.map(notif => notif.id === item.id ? { ...notif, isRead: true } : notif)
    );

    // 2. Navigate based on type!
    if (item.type === 'message') {
      navigation.navigate('ChatRoom', { userName: item.targetData });
    } else if (item.type === 'upload') {
      navigation.navigate('ResourceSharing', { courseId: 'shared_link', courseName: item.targetData });
    } else if (item.type === 'group_invite') {
      navigation.navigate('GroupDiscussion'); // Or a specific group screen if you make one
    } else if (item.type === 'reply') {
      navigation.navigate('Home'); // Sends them to the feed to see the reply
    }
  };

  const renderNotification = ({ item }: { item: AppNotification }) => (
    <TouchableOpacity 
      style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
      onPress={() => handlePressNotification(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>{getIconForType(item.type)}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.title, !item.isRead && styles.unreadText]}>{item.title}</Text>
        <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>You have no new notifications.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f4f9' },
  listContainer: { padding: 15 },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadCard: {
    backgroundColor: '#eef6ff', // A very light blue background to highlight new stuff
    borderColor: '#cce5ff',
    borderWidth: 1,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#f0f0f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: { fontSize: 20 },
  textContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
  unreadText: { fontWeight: 'bold', color: '#0059b3' },
  body: { fontSize: 14, color: '#555', marginBottom: 6, lineHeight: 20 },
  time: { fontSize: 12, color: '#999' },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007BFF',
    marginLeft: 10,
  },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 }
});