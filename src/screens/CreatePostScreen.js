import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { database, storage } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { optimizeImage, checkFileSize } from '../utils/imageOptimizer';

const CreatePostScreen = ({ navigation, route }) => {
  const { profile } = useAuth();
  const toast = useToast();
  const mediaFromCamera = route.params?.media;
  
  const [media, setMedia] = useState(mediaFromCamera || null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const pickMedia = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      toast.warning('Please grant gallery permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });

    if (!result.canceled) {
      setMedia(result.assets[0]);
    }
  };

  const handlePost = async () => {
    try {
      setLoading(true);
      setUploadProgress(0);

      if (!media) {
        toast.error('Please select a photo or video');
        return;
      }

      // Optimize image before upload
      let uploadUri = media.uri;
      if (media.type !== 'video') {
        setUploadProgress(0.1);
        const optimized = await optimizeImage(media.uri, {
          maxWidth: 1080,
          maxHeight: 1920,
          quality: 0.8,
          compress: 0.7,
        });
        uploadUri = optimized.uri;
        
        // Check file size
        const sizeCheck = checkFileSize(optimized.optimizedSize || optimized.originalSize);
        if (!sizeCheck.isValid) {
          toast.error(`File size (${sizeCheck.sizeMB}MB) exceeds maximum (${sizeCheck.maxSizeMB}MB)`);
          setLoading(false);
          return;
        }
      }

      setUploadProgress(0.2);

      // Upload media to Supabase storage
      const timestamp = Date.now();
      const fileExtension = uploadUri.split('.').pop();
      const fileName = `post_${profile.id}_${timestamp}.${fileExtension}`;
      const contentType = media.type === 'video' ? 'video/mp4' : 'image/jpeg';

      setUploadProgress(0.3);

      const { data: uploadData, error: uploadError } = await storage.uploadFile(
        uploadUri,
        fileName,
        contentType
      );

      if (uploadError) throw uploadError;

      setUploadProgress(0.8);

      // Create post in database
      const postData = {
        user_id: profile.id,
        media_url: uploadData.publicUrl,
        type: media.type === 'video' ? 'video' : 'photo',
        caption: caption || null,
        location: location || null,
      };

      const { data, error } = await database.createPost(postData);

      if (error) throw error;

      setUploadProgress(1);

      toast.success('Post created successfully!');
      setTimeout(() => {
        navigation.navigate('Home');
      }, 1000);
    } catch (error) {
      console.error('Create post error:', error);
      toast.error(error.message || 'Failed to create post');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Post</Text>
        <TouchableOpacity onPress={handlePost} disabled={loading}>
          <Ionicons
            name="checkmark"
            size={28}
            color={loading ? COLORS.gray[500] : COLORS.primary.violet}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Media Preview */}
        {media ? (
          <View style={styles.mediaContainer}>
            <Image source={{ uri: media.uri }} style={styles.media} />
            <TouchableOpacity
              style={styles.changeMediaButton}
              onPress={pickMedia}
            >
              <Ionicons name="images" size={20} color={COLORS.white} />
              <Text style={styles.changeMediaText}>Change</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.selectMediaButton} onPress={pickMedia}>
            <Ionicons name="images-outline" size={48} color={COLORS.gray[500]} />
            <Text style={styles.selectMediaText}>Select Photo or Video</Text>
          </TouchableOpacity>
        )}

        {/* Caption */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Caption</Text>
          <TextInput
            style={[styles.input, styles.captionInput]}
            value={caption}
            onChangeText={setCaption}
            placeholder="Write a caption..."
            placeholderTextColor={COLORS.gray[500]}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Location */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.locationInput}>
            <Ionicons name="location-outline" size={20} color={COLORS.gray[500]} />
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Add location"
              placeholderTextColor={COLORS.gray[500]}
            />
          </View>
        </View>

        {/* Additional Options */}
        <View style={styles.options}>
          <TouchableOpacity style={styles.optionItem}>
            <Ionicons name="people-outline" size={24} color={COLORS.white} />
            <Text style={styles.optionText}>Tag People</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem}>
            <Ionicons name="musical-notes-outline" size={24} color={COLORS.white} />
            <Text style={styles.optionText}>Add Music</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />
          </TouchableOpacity>
        </View>

        {/* Post Button */}
        <TouchableOpacity
          style={styles.postButton}
          onPress={handlePost}
          disabled={loading}
        >
          <LinearGradient
            colors={COLORS.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.postButtonGradient}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={COLORS.white} />
                <Text style={[styles.postButtonText, { marginLeft: 10 }]}>
                  Uploading {Math.round(uploadProgress * 100)}%
                </Text>
              </View>
            ) : (
              <Text style={styles.postButtonText}>Share Post</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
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
  mediaContainer: {
    position: 'relative',
    aspectRatio: 4 / 5,
    backgroundColor: COLORS.gray[900],
  },
  media: {
    width: '100%',
    height: '100%',
  },
  changeMediaButton: {
    position: 'absolute',
    bottom: SPACING.base,
    right: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  changeMediaText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  selectMediaButton: {
    aspectRatio: 4 / 5,
    backgroundColor: COLORS.gray[900],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.dark.border,
    borderStyle: 'dashed',
  },
  selectMediaText: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.base,
    marginTop: SPACING.sm,
  },
  inputGroup: {
    padding: SPACING.base,
  },
  label: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    marginBottom: SPACING.sm,
  },
  input: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    flex: 1,
  },
  captionInput: {
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    gap: SPACING.sm,
  },
  options: {
    paddingHorizontal: SPACING.base,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  optionText: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    marginLeft: SPACING.md,
  },
  postButton: {
    margin: SPACING.base,
    marginTop: SPACING.xl,
  },
  postButtonGradient: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
  },
});

export default CreatePostScreen;
