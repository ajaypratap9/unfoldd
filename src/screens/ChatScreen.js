import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const ChatScreen = ({ navigation }) => {
  const { profile } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      // Load user's conversations from database
      const { data, error } = await database.getUserConversations(profile?.id);
      
      if (error) throw error;
      
      if (data) {
        setConversations(data);
      }
    } catch (error) {
      console.error('Load conversations error:', error);
      // Mock data for demo
      setConversations([
        {
          id: '1',
          user: {
            username: 'sarah_wilson',
            avatar_url: 'https://i.pravatar.cc/150?img=1',
            is_online: true,
          },
          last_message: {
            text: 'Hey! How are you doing?',
            timestamp: new Date(Date.now() - 300000),
            is_read: false,
          },
          unread_count: 2,
        },
        {
          id: '2',
          user: {
            username: 'mike_tech',
            avatar_url: 'https://i.pravatar.cc/150?img=12',
            is_online: false,
          },
          last_message: {
            text: 'Thanks for sharing that post!',
            timestamp: new Date(Date.now() - 3600000),
            is_read: true,
          },
          unread_count: 0,
        },
        {
          id: '3',
          user: {
            username: 'emma_designs',
            avatar_url: 'https://i.pravatar.cc/150?img=5',
            is_online: true,
          },
          last_message: {
            text: 'Love your latest design! 🎨',
            timestamp: new Date(Date.now() - 7200000),
            is_read: true,
          },
          unread_count: 0,
        },
        {
          id: '4',
          user: {
            username: 'alex_photo',
            avatar_url: 'https://i.pravatar.cc/150?img=8',
            is_online: false,
          },
          last_message: {
            text: 'Can we collaborate on the next project?',
            timestamp: new Date(Date.now() - 86400000),
            is_read: false,
          },
          unread_count: 1,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  const renderConversation = ({ item }) => {
    // Convert timestamp to string to avoid serialization warning
    const conversationData = {
      ...item,
      last_message: {
        ...item.last_message,
        timestamp: item.last_message.timestamp.toISOString(),
      },
    };

    return (
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={() => navigation.navigate('Conversation', { conversation: conversationData })}
      >
        <TouchableOpacity 
          style={styles.avatarContainer}
          onPress={() => navigation.navigate('UserProfile', { userId: item.user.id })}
        >
          <Image source={{ uri: getAvatarUrl(item.user.avatar_url) }} style={styles.avatar} />
          {item.user.is_online && <View style={styles.onlineIndicator} />}
        </TouchableOpacity>

        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId: item.user.id })}>
              <Text style={styles.username}>{item.user.username}</Text>
            </TouchableOpacity>
            <Text style={styles.timestamp}>
              {formatTime(item.last_message.timestamp)}
            </Text>
          </View>
          <View style={styles.messagePreview}>
            <Text
              style={[
                styles.lastMessage,
                !item.last_message.is_read && styles.unreadMessage,
              ]}
              numberOfLines={1}
            >
              {item.last_message.text}
            </Text>
            {item.unread_count > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>{item.unread_count}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity onPress={() => navigation.navigate('NewMessage')}>
          <Ionicons name="create-outline" size={28} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.gray[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            placeholderTextColor={COLORS.gray[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Conversations List */}
      {loading ? (
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading messages...</Text>
        </View>
      ) : filteredConversations.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="chatbubbles-outline" size={64} color={COLORS.gray[600]} />
          <Text style={styles.emptyText}>No messages yet</Text>
          <Text style={styles.emptySubtext}>
            {searchQuery ? 'No results found' : 'Start a conversation'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredConversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
      )}

      {/* New Message FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NewMessage')}
      >
        <LinearGradient
          colors={COLORS.gradients.primary}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  searchContainer: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    marginLeft: SPACING.sm,
  },
  list: {
    paddingHorizontal: SPACING.base,
  },
  conversationItem: {
    flexDirection: 'row',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.black,
  },
  conversationContent: {
    flex: 1,
    justifyContent: 'center',
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  username: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
  },
  timestamp: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[500],
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray[400],
  },
  unreadMessage: {
    color: COLORS.white,
    fontWeight: FONTS.weights.semibold,
  },
  unreadBadge: {
    backgroundColor: COLORS.primary.violet,
    borderRadius: RADIUS.full,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  unreadCount: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.bold,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
  },
  emptyText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.base,
    borderRadius: RADIUS.full,
    elevation: 5,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatScreen;
