import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const NotificationsScreen = ({ navigation }) => {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const { data, error } = await database.getNotifications(profile?.id);
      
      if (error) throw error;
      
      if (data) {
        setNotifications(data);
      } else {
        // Mock data for demo
        setNotifications([
          {
            id: '1',
            type: 'like',
            from_user: {
              username: 'sarah_wilson',
              avatar_url: 'https://i.pravatar.cc/150?img=1',
            },
            post_preview: 'https://picsum.photos/200',
            text: 'liked your photo',
            created_at: new Date(Date.now() - 300000),
            is_read: false,
          },
          {
            id: '2',
            type: 'follow',
            from_user: {
              username: 'mike_tech',
              avatar_url: 'https://i.pravatar.cc/150?img=12',
            },
            text: 'started following you',
            created_at: new Date(Date.now() - 3600000),
            is_read: false,
          },
          {
            id: '3',
            type: 'comment',
            from_user: {
              username: 'emma_designs',
              avatar_url: 'https://i.pravatar.cc/150?img=5',
            },
            post_preview: 'https://picsum.photos/201',
            text: 'commented: "Amazing work! 🎨"',
            created_at: new Date(Date.now() - 7200000),
            is_read: true,
          },
          {
            id: '4',
            type: 'like',
            from_user: {
              username: 'alex_photo',
              avatar_url: 'https://i.pravatar.cc/150?img=8',
            },
            post_preview: 'https://picsum.photos/202',
            text: 'liked your reel',
            created_at: new Date(Date.now() - 86400000),
            is_read: true,
          },
        ]);
      }
    } catch (error) {
      console.error('Load notifications error:', error);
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
    const weeks = Math.floor(diff / 604800000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    if (weeks < 4) return `${weeks}w ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return { name: 'heart', color: COLORS.error };
      case 'comment':
        return { name: 'chatbubble', color: COLORS.primary.violet };
      case 'follow':
        return { name: 'person-add', color: COLORS.primary.blue };
      default:
        return { name: 'notifications', color: COLORS.white };
    }
  };

  const renderNotification = ({ item }) => {
    const icon = getNotificationIcon(item.type);
    
    return (
      <TouchableOpacity
        style={[styles.notificationItem, !item.is_read && styles.unread]}
        onPress={() => {
          if (item.post_preview) {
            navigation.navigate('PostDetail', { postId: item.post_id });
          }
        }}
      >
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: item.from_user.avatar_url }}
            style={styles.avatar}
          />
          <View style={[styles.iconBadge, { backgroundColor: icon.color }]}>
            <Ionicons name={icon.name} size={12} color={COLORS.white} />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.text}>
            <Text style={styles.username}>{item.from_user.username}</Text>
            {' '}
            {item.text}
          </Text>
          <Text style={styles.time}>{formatTime(item.created_at)}</Text>
        </View>

        {item.post_preview && (
          <Image source={{ uri: item.post_preview }} style={styles.postPreview} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="notifications-outline" size={64} color={COLORS.gray[600]} />
          <Text style={styles.emptyText}>No notifications yet</Text>
          <Text style={styles.emptySubtext}>
            When someone likes or comments on your posts, you'll see it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  notificationItem: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  unread: {
    backgroundColor: COLORS.gray[900],
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.black,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  text: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
  },
  username: {
    fontWeight: FONTS.weights.bold,
  },
  time: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.xs,
    marginTop: 4,
  },
  postPreview: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    marginLeft: SPACING.sm,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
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
    textAlign: 'center',
  },
});

export default NotificationsScreen;
