import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3;

const SavedPostsScreen = ({ navigation }) => {
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    if (profile?.id) {
      fetchSavedPosts();
    }
  }, [profile]);

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      const { data, error } = await database.getSavedPosts(profile.id);
      
      if (error) throw error;
      
      if (data) {
        setSavedPosts(data);
      }
    } catch (error) {
      console.error('Error fetching saved posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPost = ({ item }) => (
    <TouchableOpacity
      style={styles.postItem}
      onPress={() => navigation.navigate('PostDetail', { postId: item.post?.id })}
    >
      <Image source={{ uri: item.post?.media_url || item.post?.image_url }} style={styles.postImage} />
      {item.post?.type === 'reel' && (
        <View style={styles.reelIndicator}>
          <Ionicons name="play" size={20} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="bookmark-outline" size={80} color={COLORS.whiteSecondary} />
      <Text style={styles.emptyTitle}>No Saved Posts</Text>
      <Text style={styles.emptyText}>
        Save posts to easily find them later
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
        <Text style={styles.headerTitle}>Saved</Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={savedPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        contentContainerStyle={savedPosts.length === 0 ? styles.emptyList : null}
        ListEmptyComponent={renderEmpty}
        refreshing={loading}
        onRefresh={fetchSavedPosts}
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
  postItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderWidth: 0.5,
    borderColor: COLORS.dark.border,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  reelIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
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

export default SavedPostsScreen;
