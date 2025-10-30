import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import EmojiPicker from 'rn-emoji-keyboard';
import { database, realtime, storage } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const ConversationDetailScreen = ({ navigation, route }) => {
  const { profile } = useAuth();
  const toast = useToast();
  // Handle both navigation patterns:
  // From ChatScreen: { conversation: { user: {...} } }
  // From NewMessageScreen: { otherUser: {...} }
  const { conversation, otherUser: directUser, selectedMedia } = route.params || {};
  const otherUser = directUser || conversation?.user;

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(null); // For voice message playback
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null); // Track which message is playing
  const flatListRef = useRef(null);
  const realtimeChannel = useRef(null);

  useEffect(() => {
    if (!otherUser) return;
    
    loadMessages();
    subscribeToMessages();

    // Listen for media selection from MediaPickerScreen
    const unsubscribe = navigation.addListener('focus', () => {
      if (route.params?.selectedMedia) {
        sendMediaMessage(route.params.selectedMedia);
        // Clear the param
        navigation.setParams({ selectedMedia: undefined });
      }
    });
    
    return () => {
      unsubscribe();
      if (realtimeChannel.current) {
        realtime.unsubscribe(realtimeChannel.current);
      }
      // Cleanup audio on unmount
      if (playingAudio) {
        playingAudio.stopAsync();
        playingAudio.unloadAsync();
      }
    };
  }, [navigation, route.params?.selectedMedia, otherUser]);

  const loadMessages = async () => {
    if (!otherUser?.id) return;
    
    try {
      const { data, error } = await database.getConversationMessages(
        profile.id,
        otherUser.id
      );
      
      if (error) throw error;
      
      setMessages(data || []);
    } catch (error) {
      console.error('Load messages error:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!otherUser?.id) return;
    
    // Subscribe to new messages between these two users
    realtimeChannel.current = realtime.subscribeToDirectMessages(
      profile.id,
      otherUser.id,
      (payload) => {
        if (payload.eventType === 'INSERT') {
          const newMessage = payload.new;
          setMessages(prev => [...prev, newMessage]);
          scrollToBottom();
        }
      }
    );
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    setInputText('');
    setSending(true);

    try {
      const { data, error } = await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        messageText
      );

      if (error) throw error;

      // Add message locally for immediate feedback
      const newMessage = {
        id: data.id,
        text: messageText,
        sender_id: profile.id,
        receiver_id: otherUser.id,
        created_at: new Date().toISOString(),
        is_read: false,
        sender: {
          id: profile.id,
          username: profile.username,
          name: profile.name,
          avatar_url: profile.avatar_url,
        },
      };

      setMessages(prev => [...prev, newMessage]);
      scrollToBottom();
    } catch (error) {
      console.error('Send message error:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        toast.warning('Please grant gallery permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await sendMediaMessage(result.assets[0]);
      }
    } catch (error) {
      console.error('Pick image error:', error);
      toast.error('Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        toast.warning('Please grant camera permissions');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await sendMediaMessage(result.assets[0]);
      }
    } catch (error) {
      console.error('Take photo error:', error);
      toast.error('Failed to take photo');
    }
  };

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        toast.warning('Please grant microphone permissions');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(newRecording);
      setIsRecording(true);
    } catch (error) {
      console.error('Start recording error:', error);
      toast.error('Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      // Send voice message
      await sendVoiceMessage(uri);
    } catch (error) {
      console.error('Stop recording error:', error);
      toast.error('Failed to send voice message');
    }
  };

  const sendVoiceMessage = async (audioUri) => {
    try {
      setSending(true);
      toast.info('Uploading voice message...');

      const timestamp = Date.now();
      const fileName = `voice_${profile.id}_${timestamp}.m4a`;

      const { data: uploadData, error: uploadError } = await storage.uploadFile(
        audioUri,
        fileName,
        'audio/m4a'
      );

      if (uploadError) throw uploadError;

      const { data, error } = await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '🎤 Voice message',
        uploadData.publicUrl,
        'audio'
      );

      if (error) throw error;

      const newMessage = {
        id: data.id,
        text: '🎤 Voice message',
        media_url: uploadData.publicUrl,
        media_type: 'audio',
        sender_id: profile.id,
        receiver_id: otherUser.id,
        created_at: new Date().toISOString(),
        is_read: false,
        sender: {
          id: profile.id,
          username: profile.username,
          name: profile.name,
          avatar_url: profile.avatar_url,
        },
      };

      setMessages(prev => [...prev, newMessage]);
      scrollToBottom();
      toast.success('Voice message sent!');
    } catch (error) {
      console.error('Send voice message error:', error);
      toast.error('Failed to send voice message');
    } finally {
      setSending(false);
    }
  };

  const playVoiceMessage = async (messageId, audioUrl) => {
    try {
      // Stop currently playing audio if any
      if (playingAudio) {
        await playingAudio.stopAsync();
        await playingAudio.unloadAsync();
        setPlayingAudio(null);
        if (currentlyPlaying === messageId) {
          setCurrentlyPlaying(null);
          return; // Toggle off
        }
      }

      // Play new audio
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );

      setPlayingAudio(sound);
      setCurrentlyPlaying(messageId);

      // Auto-stop when finished
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setPlayingAudio(null);
          setCurrentlyPlaying(null);
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.error('Play voice message error:', error);
      toast.error('Failed to play voice message');
    }
  };

  const sendMediaMessage = async (media) => {
    try {
      setSending(true);
      toast.info('Uploading media...');

      // Upload media to storage
      const timestamp = Date.now();
      const fileExtension = media.uri.split('.').pop();
      const fileName = `chat_${profile.id}_${timestamp}.${fileExtension}`;
      const contentType = media.type === 'video' ? 'video/mp4' : 'image/jpeg';

      const { data: uploadData, error: uploadError } = await storage.uploadFile(
        media.uri,
        fileName,
        contentType
      );

      if (uploadError) throw uploadError;

      // Send message with media URL
      const { data, error } = await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '',
        uploadData.publicUrl,
        media.type === 'video' ? 'video' : 'image'
      );

      if (error) throw error;

      // Add message locally
      const newMessage = {
        id: data.id,
        text: '',
        media_url: uploadData.publicUrl,
        media_type: media.type === 'video' ? 'video' : 'image',
        sender_id: profile.id,
        receiver_id: otherUser.id,
        created_at: new Date().toISOString(),
        is_read: false,
        sender: {
          id: profile.id,
          username: profile.username,
          name: profile.name,
          avatar_url: profile.avatar_url,
        },
      };

      setMessages(prev => [...prev, newMessage]);
      scrollToBottom();
      toast.success('Media sent successfully!');
    } catch (error) {
      console.error('Send media error:', error);
      toast.error('Failed to send media');
    } finally {
      setSending(false);
    }
  };

  const handleCameraPress = () => {
    navigation.navigate('MediaPicker', {
      returnTo: 'Conversation',
      conversationId: conversation?.id || otherUser?.id,
    });
  };

  const handleEmojiPick = (emoji) => {
    setInputText(prev => prev + emoji.emoji);
    setIsEmojiPickerOpen(false);
  };

  const handleVoiceCall = async () => {
    try {
      // Prevent calling yourself
      if (profile.id === otherUser.id) {
        toast.warning('You cannot call yourself');
        return;
      }

      const { data, error } = await database.initiateCall(
        profile.id,
        otherUser.id,
        'voice'
      );

      if (error) throw error;

      navigation.navigate('VoiceCall', {
        otherUser,
        callId: data.id,
        isOutgoing: true,
      });
    } catch (error) {
      console.error('Voice call error:', error);
      toast.error('Failed to start call');
    }
  };

  const handleVideoCall = async () => {
    try {
      // Prevent calling yourself
      if (profile.id === otherUser.id) {
        toast.warning('You cannot call yourself');
        return;
      }

      const { data, error } = await database.initiateCall(
        profile.id,
        otherUser.id,
        'video'
      );

      if (error) throw error;

      navigation.navigate('VideoCall', {
        otherUser,
        callId: data.id,
        isOutgoing: true,
      });
    } catch (error) {
      console.error('Video call error:', error);
      toast.error('Failed to start call');
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const formatTime = (date) => {
    const messageDate = new Date(date);
    const now = new Date();
    const diffInHours = (now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } else {
      return messageDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const renderMessage = ({ item, index }) => {
    const isMyMessage = item.sender_id === profile.id;
    const showAvatar = !isMyMessage;
    const previousMessage = index > 0 ? messages[index - 1] : null;
    const showTime = !previousMessage || 
      new Date(item.created_at) - new Date(previousMessage.created_at) > 300000; // 5 min
    
    const hasMedia = item.media_url && item.media_type;
    const isCallMessage = item.media_type && item.media_type.startsWith('call_');

    // Call history message (centered)
    if (isCallMessage) {
      return (
        <View style={styles.callMessageContainer}>
          <View style={styles.callMessageBubble}>
            <Text style={styles.callMessageText}>{item.text}</Text>
          </View>
          {showTime && (
            <Text style={styles.callMessageTime}>
              {formatTime(item.created_at)}
            </Text>
          )}
        </View>
      );
    }

    return (
      <View style={[styles.messageRow, isMyMessage && styles.myMessageRow]}>
        {showAvatar && otherUser && (
          <Image
            source={{ uri: getAvatarUrl(otherUser.avatar_url) }}
            style={styles.messageAvatar}
          />
        )}
        
        <View style={[styles.messageContainer, isMyMessage && styles.myMessageContainer]}>
          {hasMedia ? (
            <TouchableOpacity
              style={[styles.mediaMessage, isMyMessage && styles.myMediaMessage]}
              activeOpacity={0.9}
              onPress={() => item.media_type === 'audio' && playVoiceMessage(item.id, item.media_url)}
            >
              {item.media_type === 'audio' ? (
                <View style={styles.voiceMessageContainer}>
                  <Ionicons 
                    name={currentlyPlaying === item.id ? "pause-circle" : "play-circle"} 
                    size={32} 
                    color={COLORS.primary.violet} 
                  />
                  <View style={styles.voiceWaveform}>
                    <View style={[styles.waveBar, { height: 12 }]} />
                    <View style={[styles.waveBar, { height: 20 }]} />
                    <View style={[styles.waveBar, { height: 16 }]} />
                    <View style={[styles.waveBar, { height: 24 }]} />
                    <View style={[styles.waveBar, { height: 18 }]} />
                    <View style={[styles.waveBar, { height: 22 }]} />
                    <View style={[styles.waveBar, { height: 14 }]} />
                  </View>
                  <Text style={styles.voiceMessageDuration}>0:15</Text>
                </View>
              ) : (
                <Image
                  source={{ uri: item.media_url }}
                  style={styles.messageImage}
                  resizeMode="cover"
                />
              )}
            </TouchableOpacity>
          ) : (
            <View style={[styles.messageBubble, isMyMessage && styles.myMessageBubble]}>
              <Text style={[styles.messageText, isMyMessage && styles.myMessageText]}>
                {item.text}
              </Text>
            </View>
          )}
          {showTime && (
            <Text style={[styles.messageTime, isMyMessage && styles.myMessageTime]}>
              {formatTime(item.created_at)}
            </Text>
          )}
        </View>
        
        {!showAvatar && <View style={styles.avatarSpacer} />}
      </View>
    );
  };

  if (!otherUser) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Unable to load conversation</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.headerCenter}
          onPress={() => navigation.navigate('UserProfile', { userId: otherUser.id })}
        >
          <Image
            source={{ uri: getAvatarUrl(otherUser.avatar_url) }}
            style={styles.headerAvatar}
          />
          <View>
            <Text style={styles.headerName}>{otherUser.username}</Text>
            <Text style={styles.headerStatus}>
              {otherUser.is_online ? 'Active now' : 'Offline'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleVoiceCall} style={styles.headerButton}>
            <Ionicons name="call-outline" size={26} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleVideoCall} style={styles.headerButton}>
            <Ionicons name="videocam-outline" size={28} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) => item.id || `msg-${index}`}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={scrollToBottom}
        onLayout={scrollToBottom}
        showsVerticalScrollIndicator={false}
      />

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        {/* Camera Button */}
        <TouchableOpacity style={styles.iconButton} onPress={takePhoto}>
          <Ionicons name="camera" size={26} color={COLORS.white} />
        </TouchableOpacity>

        {/* Input Field */}
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Message..."
            placeholderTextColor={COLORS.gray[500]}
            multiline
            maxLength={1000}
          />
          
          {/* Emoji Button */}
          <TouchableOpacity 
            style={styles.emojiButton}
            onPress={() => setIsEmojiPickerOpen(true)}
          >
            <Ionicons name="happy-outline" size={24} color={COLORS.gray[400]} />
          </TouchableOpacity>
        </View>

        {/* Conditional Button: Plus or Send or Voice */}
        {inputText.trim().length > 0 ? (
          // Send Button (when typing)
          <TouchableOpacity
            style={styles.sendButton}
            onPress={sendMessage}
            disabled={sending}
          >
            <LinearGradient
              colors={COLORS.gradients.primary}
              style={styles.sendButtonGradient}
            >
              <Ionicons name="send" size={20} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.rightButtons}>
            {/* Voice Message Button */}
            <TouchableOpacity
              style={styles.iconButton}
              onPressIn={startRecording}
              onPressOut={stopRecording}
            >
              <Ionicons 
                name={isRecording ? "mic" : "mic-outline"} 
                size={26} 
                color={isRecording ? COLORS.error : COLORS.white} 
              />
            </TouchableOpacity>

            {/* Plus Button (Media Picker) */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setShowMediaOptions(true)}
            >
              <Ionicons name="add-circle-outline" size={26} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Media Options Modal */}
      <Modal
        visible={showMediaOptions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMediaOptions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMediaOptions(false)}
        >
          <View style={styles.mediaOptionsContainer}>
            <TouchableOpacity
              style={styles.mediaOption}
              onPress={() => {
                setShowMediaOptions(false);
                pickImage();
              }}
            >
              <Ionicons name="image" size={24} color={COLORS.white} />
              <Text style={styles.mediaOptionText}>Photo & Video</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.mediaOption}
              onPress={() => {
                setShowMediaOptions(false);
                takePhoto();
              }}
            >
              <Ionicons name="camera" size={24} color={COLORS.white} />
              <Text style={styles.mediaOptionText}>Camera</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Emoji Picker */}
      <EmojiPicker
        onEmojiSelected={handleEmojiPick}
        open={isEmojiPickerOpen}
        onClose={() => setIsEmojiPickerOpen(false)}
        enableSearchBar
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerButton: {
    padding: SPACING.xs,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  headerName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
  },
  headerStatus: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[500],
  },
  messagesList: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.xs,
  },
  myMessageRow: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: SPACING.xs,
  },
  avatarSpacer: {
    width: 0,
  },
  messageContainer: {
    maxWidth: '75%',
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.gray[800],
  },
  myMessageBubble: {
    backgroundColor: COLORS.primary.violet,
    borderWidth: 0,
  },
  messageText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    lineHeight: 20,
  },
  myMessageText: {
    color: COLORS.white,
  },
  mediaMessage: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: COLORS.gray[900],
    borderWidth: 1,
    borderColor: COLORS.gray[800],
  },
  myMediaMessage: {
    borderWidth: 0,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: RADIUS.xl,
  },
  messageTime: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[500],
    marginTop: 4,
    paddingHorizontal: 4,
  },
  myMessageTime: {
    textAlign: 'right',
    marginRight: 4,
    marginLeft: 0,
  },
  callMessageContainer: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  callMessageBubble: {
    backgroundColor: COLORS.gray[800],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  callMessageText: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.sm,
  },
  callMessageTime: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[600],
    marginTop: 4,
  },
  voiceMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
    minWidth: 200,
  },
  voiceWaveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  waveBar: {
    width: 3,
    backgroundColor: COLORS.primary.violet,
    borderRadius: 2,
  },
  voiceMessageText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
  },
  voiceMessageDuration: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
    backgroundColor: COLORS.black,
    gap: SPACING.xs,
  },
  iconButton: {
    padding: SPACING.xs,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.full,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    maxHeight: 100,
    paddingVertical: SPACING.sm,
  },
  emojiButton: {
    padding: SPACING.xs,
  },
  rightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  sendButton: {
    borderRadius: RADIUS.full,
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
    paddingBottom: 100,
  },
  mediaOptionsContainer: {
    backgroundColor: COLORS.gray[900],
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.sm,
  },
  mediaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  mediaOptionText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.medium,
  },
  errorText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    textAlign: 'center',
    marginTop: SPACING['3xl'],
  },
});

export default ConversationDetailScreen;
