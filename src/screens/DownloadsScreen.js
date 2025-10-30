import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Video } from 'expo-av';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import * as FileSystem from 'expo-file-system';

const DownloadsScreen = ({ navigation }) => {
  const { profile } = useAuth();
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads = async () => {
    try {
      setLoading(true);
      const { data, error } = await database.supabase
        .from('downloads')
        .select(`
          *,
          posts:post_id (
            id,
            caption,
            media_url,
            type,
            user_id,
            profiles:user_id (
              username,
              avatar_url
            )
          )
        `)
        .eq('user_id', profile?.id)
        .order('downloaded_at', { ascending: false });

      if (error) throw error;
      setDownloads(data || []);
    } catch (error) {
      console.error('Error fetching downloads:', error);
      Alert.alert('Error', 'Failed to load downloads');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDownload = (item) => {
    Alert.alert(
      'Delete Download',
      'Are you sure you want to delete this download?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete from database
              const { error } = await database.supabase
                .from('downloads')
                .delete()
                .eq('id', item.id);

              if (error) throw error;

              // Delete local file
              try {
                const fileInfo = await FileSystem.getInfoAsync(item.file_uri);
                if (fileInfo.exists) {
                  await FileSystem.deleteAsync(item.file_uri);
                }
              } catch (fileError) {
                console.log('File already deleted or not found');
              }

              Alert.alert('Success', 'Download deleted successfully');
              fetchDownloads();
            } catch (error) {
              console.error('Error deleting download:', error);
              Alert.alert('Error', 'Failed to delete download');
            }
          },
        },
      ]
    );
  };

  const renderDownload = ({ item }) => (
    <TouchableOpacity 
      style={styles.downloadItem}
      onPress={() => {
        // Open reel in viewer
        navigation.navigate('PostDetail', { postId: item.posts?.id });
      }}
    >
      <View style={styles.thumbnailContainer}>
        <Image 
          source={{ uri: item.posts?.media_url }} 
          style={styles.thumbnail} 
        />
        <View style={styles.playIconOverlay}>
          <Ionicons name="play-circle" size={40} color={COLORS.white} />
        </View>
      </View>
      <View style={styles.downloadInfo}>
        <Text style={styles.fileName} numberOfLines={2}>
          {item.posts?.caption || 'Untitled Reel'}
        </Text>
        <Text style={styles.username}>@{item.posts?.profiles?.username || 'user'}</Text>
        <Text style={styles.date}>
          {new Date(item.downloaded_at).toLocaleDateString()}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteDownload(item)}
      >
        <Ionicons name="trash-outline" size={24} color={COLORS.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="download-outline" size={80} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>No Downloads</Text>
      <Text style={styles.emptyText}>
        Downloaded reels will appear here
      </Text>
      <Text style={styles.emptySubtext}>
        Tap the three-dot menu on any reel to download it
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Downloads</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.violet} />
          <Text style={styles.loadingText}>Loading downloads...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Downloads</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={fetchDownloads}
        >
          <Ionicons name="refresh" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={downloads}
        renderItem={renderDownload}
        keyExtractor={(item) => item.id}
        contentContainerStyle={downloads.length === 0 ? styles.emptyList : styles.list}
        ListEmptyComponent={renderEmpty}
        refreshing={loading}
        onRefresh={fetchDownloads}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: 60,
    paddingBottom: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  backButton: {
    padding: SPACING.xs,
  },
  refreshButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONTS.sizes.base,
    color: COLORS.text,
    marginTop: SPACING.base,
  },
  list: {
    padding: SPACING.base,
  },
  emptyList: {
    flex: 1,
  },
  downloadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  thumbnail: {
    width: 80,
    height: 120,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.border,
  },
  playIconOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: RADIUS.md,
  },
  downloadInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  fileName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.text,
    marginBottom: 4,
  },
  username: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary.violet,
    marginBottom: 4,
  },
  date: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  deleteButton: {
    padding: SPACING.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginTop: SPACING.base,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONTS.sizes.base,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default DownloadsScreen;
