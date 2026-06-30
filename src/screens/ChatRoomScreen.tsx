import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  Image,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker'; 
import * as Clipboard from 'expo-clipboard'; 
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler'; 
import { RootStackParamList } from '../../App';

import { ref, onValue, push, set, serverTimestamp, update } from 'firebase/database';
import { rtdb, auth } from '../firebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatRoom'>;

type Message = {
  id: string;
  text: string;
  sender: string; 
  senderName?: string;
  timestamp: string;
  imageUrl?: string; 
  createdAt?: any;
  edited?: boolean; 
  replyToText?: string; 
  replyToSender?: string;
  deletedFor?: Record<string, boolean>; 
};

export default function ChatRoomScreen({ route, navigation }: Props) {
  const params = route.params || {};
  
  const chatTitle = (params as any).userName || (params as any).name || (params as any).groupName || 'Chat';
  
  // Safe Firebase ID generation
  const fallbackId = chatTitle.replace(/\s+/g, '_').toLowerCase();
  const rawGroupId = String((params as any).groupId || (params as any).id || fallbackId);
  const groupId = rawGroupId.replace(/[\.#$\[\]]/g, '');

  const flatListRef = useRef<FlatList>(null);
  let swipeableRefs = useRef<Map<string, any>>(new Map()).current;

  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const currentUser = auth?.currentUser;

  useEffect(() => {
    navigation.setOptions({ headerTitle: chatTitle });
  }, [navigation, chatTitle]); 

  useEffect(() => {
    if (!groupId) return;

    const messagesRef = ref(rtdb, `groups/${groupId}/messages`);
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loadedMessages = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter((msg: Message) => !msg.deletedFor?.[currentUser?.uid || '']);
        
        loadedMessages.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setMessages(loadedMessages);
      } else {
        setMessages([{ id: '1', text: `This is the start of your secure chat in ${chatTitle}.`, sender: 'system', timestamp: formatTime(new Date()) }]);
      }
    });

    return () => unsubscribe(); 
  }, [groupId, chatTitle]);

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; 
    const strMinutes = minutes < 10 ? '0' + minutes : minutes.toString();
    return `${hours}:${strMinutes} ${ampm}`;
  };

  const handleLongPress = (item: Message) => {
    if (item.sender === 'system' || item.text.includes('🚫 You deleted')) return; 

    const isMe = item.sender === currentUser?.uid;

    const options: any[] = [
      { text: "Cancel", style: "cancel" },
      { text: "Copy Text", onPress: async () => await Clipboard.setStringAsync(item.text) },
      { text: "Reply", onPress: () => setReplyingTo(item) },
      { 
        text: "Delete for me", 
        onPress: async () => {
          const msgRef = ref(rtdb, `groups/${groupId}/messages/${item.id}`);
          await update(msgRef, { [`deletedFor/${currentUser?.uid}`]: true });
        }
      }
    ];

    if (isMe) {
      options.push({ 
        text: "Edit Message", 
        onPress: () => {
          setEditingMessage(item);
          setInputText(item.text); 
          setReplyingTo(null); 
        }
      });
      options.push({ 
        text: "Delete for everyone", 
        style: "destructive",
        onPress: async () => {
          const msgRef = ref(rtdb, `groups/${groupId}/messages/${item.id}`);
          await update(msgRef, { text: '🚫 You deleted this message', imageUrl: null });
        } 
      });
    }

    Alert.alert("Message Options", "What would you like to do?", options);
  };

  const sendMessage = async () => {
    if (inputText.trim() === '') return; 
    
    if (!groupId) {
      Alert.alert("Missing ID", "The chat room doesn't know which group to send this to!");
      return;
    }

    const textToSend = inputText.trim();
    setInputText(''); 

    try {
      if (editingMessage) {
        const messageRef = ref(rtdb, `groups/${groupId}/messages/${editingMessage.id}`);
        await update(messageRef, { text: textToSend, edited: true });
        setEditingMessage(null);
      } else {
        const newMessageRef = push(ref(rtdb, `groups/${groupId}/messages`));
        const payload: any = {
          text: textToSend,
          sender: currentUser?.uid,
          senderName: currentUser?.displayName || 'User',
          timestamp: formatTime(new Date()),
          createdAt: serverTimestamp(),
        };

        if (replyingTo) {
          payload.replyToText = replyingTo.text;
          payload.replyToSender = replyingTo.senderName || 'User';
          setReplyingTo(null);
        }

        await set(newMessageRef, payload);

        const groupRef = ref(rtdb, `groups/${groupId}`);
        await update(groupRef, {
          latestMessage: `${currentUser?.displayName?.split(' ')[0] || 'User'}: ${textToSend}`,
          lastActive: serverTimestamp()
        });
      }
    } catch (error) {
      Alert.alert("Error", "Could not send message.");
    }
  };

  const handleAttachment = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) return;

    const pickerResult = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.7 });

    if (!pickerResult.canceled && groupId) {
      const imageUri = pickerResult.assets[0].uri;
      try {
        const newMessageRef = push(ref(rtdb, `groups/${groupId}/messages`));
        await set(newMessageRef, {
          text: inputText !== '' ? inputText : 'Photo',
          sender: currentUser?.uid,
          senderName: currentUser?.displayName || 'User',
          timestamp: formatTime(new Date()),
          createdAt: serverTimestamp(),
          imageUrl: imageUri 
        });
        setInputText('');
      } catch (error) {
        console.error(error);
      }
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.sender === currentUser?.uid;
    const isSystem = item.sender === 'system';

    if (isSystem) return <View style={styles.systemMessageContainer}><Text style={styles.systemMessageText}>{item.text}</Text></View>;

    const renderLeftActions = () => (
      <View style={styles.swipeReplyAction}><Text style={styles.swipeReplyText}>↳ Reply</Text></View>
    );

    return (
      <Swipeable 
        ref={ref => { if (ref && item.id) swipeableRefs.set(item.id, ref); }}
        renderLeftActions={renderLeftActions}
        onSwipeableWillOpen={() => {
          setReplyingTo(item);
          setEditingMessage(null); 
          setTimeout(() => swipeableRefs.get(item.id)?.close(), 0);
        }}
        overshootLeft={false}
      >
        <TouchableOpacity 
          activeOpacity={0.8}
          onLongPress={() => handleLongPress(item)}
          style={[styles.messageWrapper, isMe ? styles.myMessageWrapper : styles.theirMessageWrapper]}
        >
          {!isMe && (
            <Image source={{ uri: `https://ui-avatars.com/api/?name=${item.senderName?.replace(/\s+/g, '+') || 'U'}&background=random` }} style={styles.avatar} />
          )}

          <View style={[
            styles.messageBubble, 
            isMe ? styles.myMessage : styles.theirMessage,
            item.text.includes('🚫') && { backgroundColor: isMe ? '#6cb2fb' : '#f0f0f0' }
          ]}>
            
            {item.replyToText && (
              <View style={styles.replyBubble}>
                <Text style={styles.replySender}>{item.replyToSender}</Text>
                <Text style={styles.replyText} numberOfLines={1}>{item.replyToText}</Text>
              </View>
            )}

            {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.attachedImage} />}

            <Text style={[styles.messageText, isMe ? styles.myMessageText : styles.theirMessageText, item.text.includes('🚫') && { fontStyle: 'italic' }]}>
              {item.text}
            </Text>
            
            <View style={styles.timeContainer}>
              {item.edited && <Text style={[styles.editedText, isMe ? styles.myTimestamp : styles.theirTimestamp]}>(edited) </Text>}
              <Text style={[styles.timestampText, isMe ? styles.myTimestamp : styles.theirTimestamp]}>{item.timestamp}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80} >
          
          <FlatList
            ref={flatListRef} 
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            automaticallyAdjustKeyboardInsets={true} 
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />

          {(replyingTo || editingMessage) && (
            <View style={styles.statusBanner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusBannerTitle}>{editingMessage ? '✏️ Editing Message' : `↳ Replying to ${replyingTo?.senderName}`}</Text>
                <Text style={styles.statusBannerText} numberOfLines={1}>{editingMessage ? editingMessage.text : replyingTo?.text}</Text>
              </View>
              <TouchableOpacity onPress={() => { setReplyingTo(null); setEditingMessage(null); setInputText(''); }}>
                <Text style={styles.cancelStatusText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputContainer}>
            <TouchableOpacity style={styles.attachButton} onPress={handleAttachment}>
              <Text style={styles.attachButtonText}>+</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor="#888" 
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity style={[styles.sendButton, inputText.trim() === '' && { opacity: 0.5 }]} onPress={sendMessage}>
              <Text style={styles.sendButtonText}>{editingMessage ? "Save" : "Send"}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f4f9' },
  container: { flex: 1 },
  messageList: { padding: 15, paddingBottom: 20 },
  systemMessageContainer: { alignSelf: 'center', backgroundColor: '#e0e0e0', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginVertical: 10 },
  systemMessageText: { fontSize: 12, color: '#555', fontStyle: 'italic' },
  
  swipeReplyAction: { justifyContent: 'center', backgroundColor: 'transparent', width: 80, paddingLeft: 10 },
  swipeReplyText: { color: '#007BFF', fontWeight: 'bold' },

  messageWrapper: { marginBottom: 15, maxWidth: '85%', flexDirection: 'row', alignItems: 'flex-end' },
  myMessageWrapper: { alignSelf: 'flex-end', justifyContent: 'flex-end' },
  theirMessageWrapper: { alignSelf: 'flex-start', justifyContent: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, marginRight: 8 },
  messageBubble: { padding: 12, borderRadius: 20, minWidth: 100, overflow: 'hidden' },
  myMessage: { backgroundColor: '#007BFF', borderBottomRightRadius: 5 },
  theirMessage: { backgroundColor: '#e5e5ea', borderBottomLeftRadius: 5 },
  
  replyBubble: { backgroundColor: 'rgba(0,0,0,0.1)', padding: 8, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: '#0059b3', marginBottom: 8 },
  replySender: { fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 2 },
  replyText: { fontSize: 13, color: '#444' },

  attachedImage: { width: 220, height: 220, borderRadius: 10, marginBottom: 8, backgroundColor: '#ccc' },
  messageText: { fontSize: 16, marginBottom: 4 }, 
  myMessageText: { color: '#fff' },
  theirMessageText: { color: '#000' },
  
  timeContainer: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  editedText: { fontSize: 10, fontStyle: 'italic' },
  timestampText: { fontSize: 11 },
  myTimestamp: { color: 'rgba(255, 255, 255, 0.7)' }, 
  theirTimestamp: { color: 'rgba(0, 0, 0, 0.5)' },    
  
  statusBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e6f2ff', padding: 10, borderTopLeftRadius: 15, borderTopRightRadius: 15, marginHorizontal: 10 },
  statusBannerTitle: { fontSize: 12, fontWeight: 'bold', color: '#0059b3' },
  statusBannerText: { fontSize: 14, color: '#333', marginTop: 2 },
  cancelStatusText: { fontSize: 20, color: '#888', paddingHorizontal: 10 },

  inputContainer: { flexDirection: 'row', padding: 10, paddingBottom: Platform.OS === 'android' ? 20 : 10, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  attachButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e5e5ea', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  attachButtonText: { fontSize: 24, color: '#555', lineHeight: 26 },
  input: { flex: 1, backgroundColor: '#f4f4f9', borderRadius: 20, paddingHorizontal: 15, paddingTop: 12, paddingBottom: 12, maxHeight: 100, fontSize: 16, color: '#000' },
  sendButton: { marginLeft: 10, backgroundColor: '#007BFF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20 },
  sendButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});