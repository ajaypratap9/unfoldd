import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Dimensions, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3;

const ArchiveScreen = ({ navigation }) => {
  const [archivedPosts, setArchivedPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();

  useEffect(() => {
    if (profile?.id) {
      fetchArchivedPosts();
    }
  }, [profile]);

  const fetchArchivedPosts = async () => {
    try {
      setLoading(true);
      const { data, error } = await database.getArchivedPosts(profile.id);
      
      if (error) throw error;
      
      if (data) {
        setArchivedPosts(data);
      }
    } catch (error) {
      console.error('Error fetching archived posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDaysRemaining = (archivedAt) => {
    const archived = new Date(archivedAt);
    const now = new Date();
    const daysPassed = Math.floor((now - archived) / (1000 * 60 * 60 * 24));
    const daysRemaining = 30 - daysPassed;
    return Math.max(0, daysRemaining);
  };

  const handleRestorePost = async (postId) => {
    Alert.alert(
      'Restore Post',
      'This post will be restored to your profile and visible to everyone',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            try {
              const { error } = await database.restorePost(postId);
              if (error) throw error;
              
              Alert.alert('Success', 'Post restored successfully');
              fetchArchivedPosts();
            } catch (error) {
              Alert.alert('Error', 'Failed to restore post');
            }
          },
        },
      ]
    );
  };

  const handlePermanentDelete = async (postId) => {
    Alert.alert(
      'Delete Permanently',
      'This will permanently delete your post. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await database.deletePost(postId);
              if (error) throw error;
              
              Alert.alert('Success', 'Post deleted permanently');
              fetchArchivedPosts();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  const renderPost = ({ item }) => {
    const daysRemaining = calculateDaysRemaining(item.archived_at);
    
    return (
      <View style={styles.postWrapper}>
        <TouchableOpacity
          style={styles.postItem}
          onLongPress={() => {}}
        >
          <Image source={{ uri: item.media_url || item.image_url }} style={styles.postImage} />
          {item.type === 'reel' && (
            <View style={styles.reelIndicator}>
              <Ionicons name="play" size={20} color="#fff" />
            </View>
          )}
          <View style={styles.daysRemaining}>
            <Text style={styles.daysText}>{daysRemaining}d</Text>
          </View>
        </TouchableOpacity>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.restoreBtn]}
            onPress={() => handleRestorePost(item.id)}
          >
            <Ionicons name="refresh-outline" size={16} color={COLORS.white} />
            <Text style={styles.actionBtnText}>Restore</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handlePermanentDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.error} />
            <Text style={[styles.actionBtnText, styles.deleteBtnText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="archive-outline" size={80} color={COLORS.whiteSecondary} />
      <Text style={styles.emptyTitle}>No Archived Posts</Text>
      <Text style={styles.emptyText}>
        Archive posts to hide them from your profile
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Archive</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.infoBar}>
        <Ionicons name="lock-closed" size={16} color={COLORS.whiteSecondary} />
        <Text style={styles.infoText}>Only you can see archived posts</Text>
      </View>

      <FlatList
        data={archivedPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id.toString()}
        numColumns={1}
        contentContainerStyle={archivedPosts.length === 0 ? styles.emptyList : styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshing={loading}
        onRefresh={fetchArchivedPosts}
      />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  placeholder: {
    width: 40,
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: COLORS.dark.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.whiteSecondary,
    marginLeft: 8,
  },
  listContent: {
    paddingBottom: 20,
  },
  postWrapper: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  postItem: {
    width: '100%',
    height: width * 0.9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.gray[900],
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  reelIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 6,
  },
  daysRemaining: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  restoreBtn: {
    backgroundColor: COLORS.primary.violet,
  },
  deleteBtn: {
    backgroundColor: COLORS.gray[800],
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  deleteBtnText: {
    color: COLORS.error,
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.whiteSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default ArchiveScreen;
