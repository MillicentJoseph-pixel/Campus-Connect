import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  StatusBar,
  Share 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App'; 

// --- FIREBASE IMPORTS ---
import { signOut } from 'firebase/auth';
import { auth, rtdb } from '../firebaseConfig'; 
import { ref, push, set, onValue } from 'firebase/database'; 
// ------------------------------

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

type Comment = {
  id: string;
  author: string;
  text: string;
};

type Post = {
  id: string;
  author: string;
  authorBio?: string; // 👈 NEW: Added authorBio to our Post type
  content: string;
  likes: number;
  comments: Comment[];
  isLiked: boolean;
  timestamp?: number; 
};

export default function HomeScreen({ navigation }: Props) {
  const flatListRef = useRef<FlatList>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostText, setNewPostText] = useState('');
  
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const [currentUserName, setCurrentUserName] = useState('Student');
  const [currentUserBio, setCurrentUserBio] = useState('Student at University.'); // 👈 NEW: State to hold the bio

  // 1. Listen for the user's real name AND bio in REAL-TIME
  useEffect(() => {
    const currentUser = auth.currentUser; 
    if (!currentUser) return;

    const userProfileRef = ref(rtdb, `users/${currentUser.uid}`);
    
    const unsubscribe = onValue(userProfileRef, (snapshot) => {
      if (snapshot.exists()) {
        const userData = snapshot.val();
        if (userData.name) {
          setCurrentUserName(userData.name); 
        }
        if (userData.bio) { // 👈 NEW: Fetch the bio too!
          setCurrentUserBio(userData.bio);
        }
      }
    });

    return () => unsubscribe(); 
  }, []);

  // 2. Listen to the global database for ALL posts in real-time!
  useEffect(() => {
    const postsRef = ref(rtdb, 'posts');
    
    const unsubscribe = onValue(postsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        
        const parsedPosts = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
          comments: data[key].comments ? Object.values(data[key].comments) : []
        }));

        parsedPosts.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        
        setPosts(parsedPosts);
      } else {
        setPosts([]); 
      }
    });

    return () => unsubscribe(); 
  }, []);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              navigation.replace('Login');
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Error', 'There was a problem signing out.');
            }
          }
        }
      ]
    );
  };

  // 3. Save posts directly to Firebase
  const handleCreatePost = async () => {
    if (newPostText.trim() === '') return;

    const postsRef = ref(rtdb, 'posts');
    const newPostRef = push(postsRef); 

    const newPost = {
      author: currentUserName,
      authorBio: currentUserBio, // 👈 NEW: Attach the real bio to the post
      content: newPostText.trim(),
      likes: 0,
      isLiked: false,
      timestamp: Date.now(), 
    };

    try {
      await set(newPostRef, newPost); 
      setNewPostText(''); 
    } catch (error) {
      console.error("Error creating post:", error);
      Alert.alert("Error", "Could not save your post.");
    }
  };

  const toggleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const handleCommentToggle = (postId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
    } else {
      setActiveCommentPostId(postId);
    }
    setCommentText(''); 
  };

  const submitComment = async (postId: string) => {
    if (commentText.trim() === '') return;
    
    const commentRef = push(ref(rtdb, `posts/${postId}/comments`));
    
    const newComment = {
      id: commentRef.key,
      author: currentUserName,
      text: commentText.trim(),
      timestamp: Date.now()
    };

    try {
      await set(commentRef, newComment); 
      setCommentText(''); 
    } catch (error) {
      console.error("Error saving comment:", error);
    }
  };

  const handleShare = async (postContent: string) => {
    try {
      await Share.share({
        message: `Check out this post on Campus Connect:\n\n"${postContent}"`,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const renderPost = ({ item }: { item: Post }) => {
    const safeComments = Array.isArray(item.comments) ? item.comments : [];

    return (
      <View style={styles.postCard}>
        <View style={styles.postHeader}>
          <TouchableOpacity 
            style={{flexDirection: 'row', alignItems: 'center'}}
            // 👈 NEW: Pass the actual bio from the post, or a fallback if it's an old post
            onPress={() => navigation.navigate('PublicProfile', { 
              name: item.author, 
              bio: item.authorBio || 'Student at University.' 
            })}
          >
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{item.author.charAt(0)}</Text>
            </View>
            <Text style={styles.postAuthor}>{item.author}</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.postContent}>{item.content}</Text>
        
        <View style={styles.postActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => toggleLike(item.id)}>
            <Text style={[styles.actionText, item.isLiked && styles.likedText]}>
              {item.isLiked ? '❤️' : '🤍'} {item.likes}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => handleCommentToggle(item.id)}>
            <Text style={styles.actionText}>💬 {safeComments.length}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => handleShare(item.content)}>
            <Text style={styles.actionText}>↗️ Share</Text>
          </TouchableOpacity>
        </View>

        {activeCommentPostId === item.id && (
          <View style={styles.commentsSection}>
            {safeComments.map(comment => (
              <View key={comment.id} style={styles.commentItem}>
                <Text style={styles.commentAuthor}>{comment.author}</Text>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            ))}

            {safeComments.length === 0 && (
              <Text style={styles.noCommentsText}>Be the first to comment!</Text>
            )}

            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                placeholderTextColor="#888"
                value={commentText}
                onChangeText={setCommentText}
                onFocus={() => {
                  setTimeout(() => {
                    flatListRef.current?.scrollToItem({
                      item: item,
                      animated: true,
                      viewPosition: 1 
                    });
                  }, 250);
                }}
              />
              <TouchableOpacity 
                style={[styles.commentSubmitButton, commentText.trim() === '' && { backgroundColor: '#a0cfff' }]} 
                onPress={() => submitComment(item.id)}
                disabled={commentText.trim() === ''}
              >
                <Text style={styles.commentSubmitText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        
        <View style={styles.customHeader}>
          <Text style={styles.appTitle}>Campus Connect</Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity 
              style={[styles.notificationButton, { marginRight: 15 }]} 
              onPress={() => navigation.navigate('Search')}
            >
              <Text style={styles.notificationIcon}>🔍</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.notificationButton, { marginRight: 15 }]} 
              onPress={() => navigation.navigate('Notifications')}
            >
              <Text style={styles.notificationIcon}>🔔</Text>
              <View style={styles.notificationBadge} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.notificationButton} 
              onPress={handleSignOut}
            >
              <Text style={styles.notificationIcon}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.quickLinksWrapper}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.quickLinksContainer}
          >
            <TouchableOpacity style={styles.quickLink} onPress={() => navigation.navigate('Profile')}>
              <Text style={styles.quickLinkText}>👤 Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => navigation.navigate('Directory')}>
              <Text style={styles.quickLinkText}>📖 Directory</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => navigation.navigate('Messages')}>
              <Text style={styles.quickLinkText}>💬 Messages</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => navigation.navigate('GroupDiscussion')}>
              <Text style={styles.quickLinkText}>👥 Groups</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.createPostContainer}>
          <TextInput
            style={styles.postInput}
            placeholder="Share an academic update or question..."
            placeholderTextColor="#888"
            multiline
            value={newPostText}
            onChangeText={setNewPostText}
          />
          <TouchableOpacity 
            style={[styles.postButton, newPostText.trim() === '' && styles.postButtonDisabled]} 
            onPress={handleCreatePost}
          >
            <Text style={styles.postButtonText}>Post</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatListRef}
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          contentContainerStyle={styles.feedContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled" 
          automaticallyAdjustKeyboardInsets={true} 
          
          // Performance updates!
          initialNumToRender={5} 
          maxToRenderPerBatch={5} 
          windowSize={5} 
          removeClippedSubviews={true} 
        />
        
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  container: { flex: 1, backgroundColor: '#f4f4f9' },
  customHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  appTitle: { fontSize: 22, fontWeight: '900', color: '#007BFF' },
  notificationButton: { padding: 5, position: 'relative' },
  notificationIcon: { fontSize: 24, color: '#333' },
  notificationBadge: { position: 'absolute', top: 4, right: 4, width: 10, height: 10, backgroundColor: '#ff3b30', borderRadius: 5, borderWidth: 1, borderColor: '#fff' },
  quickLinksWrapper: { backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#ddd' },
  quickLinksContainer: { flexDirection: 'row', padding: 15, alignItems: 'center' },
  quickLink: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#f0f0f5', borderRadius: 20, marginRight: 10 },
  quickLinkText: { fontSize: 14, fontWeight: '600', color: '#333' },
  createPostContainer: { padding: 15, backgroundColor: '#fff', marginBottom: 10, borderBottomWidth: 1, borderColor: '#ddd' },
  postInput: { backgroundColor: '#f9f9f9', borderRadius: 10, padding: 15, fontSize: 16, minHeight: 80, textAlignVertical: 'top', color: '#333', marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  postButton: { backgroundColor: '#007BFF', paddingVertical: 10, borderRadius: 20, alignItems: 'center', width: 100, alignSelf: 'flex-end' },
  postButtonDisabled: { backgroundColor: '#a0cfff' },
  postButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  feedContainer: { paddingHorizontal: 15, paddingBottom: 20 },
  postCard: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#007BFF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  postAuthor: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  postContent: { fontSize: 15, color: '#444', lineHeight: 22, marginBottom: 15 },
  postActions: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#eee', paddingTop: 12 },
  actionButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5 },
  actionText: { fontSize: 14, color: '#666', fontWeight: '500' },
  likedText: { color: '#e0245e' }, 
  commentsSection: { marginTop: 15, borderTopWidth: 1, borderColor: '#f0f0f5', paddingTop: 10 },
  commentItem: { backgroundColor: '#f9f9f9', padding: 10, borderRadius: 10, marginBottom: 8 },
  commentAuthor: { fontWeight: 'bold', fontSize: 13, color: '#333', marginBottom: 2 },
  commentText: { fontSize: 14, color: '#555' },
  noCommentsText: { fontStyle: 'italic', color: '#888', marginBottom: 10, textAlign: 'center' },
  commentInputContainer: { flexDirection: 'row', marginTop: 5, alignItems: 'center' },
  commentInput: { flex: 1, backgroundColor: '#f0f0f5', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, fontSize: 14, color: '#333', marginRight: 10 },
  commentSubmitButton: { backgroundColor: '#007BFF', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20 },
  commentSubmitText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});