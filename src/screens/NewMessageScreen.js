import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import AuthContext from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';

const NewMessageScreen = ({ navigation }) => {
  const { user: profile } = useContext(AuthContext);
  const [following, setFollowing] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadFollowing();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = following.filter(user =>
        user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(following);
    }
  }, [searchQuery, following]);

  const loadFollowing = async () => {
    try {
      if (!profile?.id) return;
      
      const { data, error } = await database.getFollowing(profile.id);
      
      if (error) throw error;
      
      setFollowing(data || []);
      setFilteredUsers(data || []);
    } catch (error) {
      console.error('Load following error:', error);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = (user) => {
    navigation.navigate('Conversation', { otherUser: user });
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => startConversation(item)}
    >
      <Image 
        source={{ uri: getAvatarUrl(item.avatar_url) }} 
        style={styles.userAvatar} 
      />
      <View style={styles.userInfo}>
        <View style={styles.usernameRow}>
          <Text style={styles.username}>{item.username}</Text>
          {item.is_verified && (
            <Ionicons name="checkmark-circle" size={16} color={COLORS.primary.violet} />
          )}
        </View>
        {item.name && <Text style={styles.userFullName}>{item.name}</Text>}
        {item.bio && <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="people-outline" size={64} color={COLORS.gray[600]} />
      <Text style={styles.emptyTitle}>No Following Yet</Text>
      <Text style={styles.emptySubtitle}>
        Follow users to start messaging them
      </Text>
      <TouchableOpacity
        style={styles.exploreButton}
        onPress={() => navigation.navigate('Explore')}
      >
        <Text style={styles.exploreButtonText}>Explore Users</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.title}>New Message</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.gray[500]} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search following..."
            placeholderTextColor={COLORS.gray[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray[500]} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Users List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.violet} />
        </View>
      ) : filteredUsers.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderText}>
              {searchQuery ? 'Search Results' : 'Following'} ({filteredUsers.length})
            </Text>
          </View>
          <FlatList
            data={filteredUsers}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />
        </>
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
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  searchContainer: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.black,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    marginLeft: SPACING.sm,
  },
  listHeader: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.gray[950],
  },
  listHeaderText: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    paddingBottom: SPACING.lg,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  userInfo: {
    flex: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  username: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  userFullName: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
  },
  userBio: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    fontSize: FONTS.sizes.base,
    color: COLORS.gray[500],
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 22,
  },
  exploreButton: {
    backgroundColor: COLORS.primary.violet,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    marginTop: SPACING.xl,
  },
  exploreButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
});

export default NewMessageScreen;
