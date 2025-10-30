import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database, storage } from '../services/supabase';
import { useAuth } from '../context/AuthContext';

const ReelCaptionScreen = ({ navigation, route }) => {
  const { videoUri, editingData } = route.params;
  const { profile } = useAuth();

  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [location, setLocation] = useState('');
  const [uploading, setUploading] = useState(false);

  const extractHashtags = (text) => {
    const hashtagRegex = /#(\w+)/g;
    const matches = text.match(hashtagRegex);
    return matches ? matches.map(tag => tag.substring(1)) : [];
  };

  const handleUpload = async () => {
    if (uploading) return;

    try {
      setUploading(true);

      // Upload video to storage
      const timestamp = Date.now();
      const fileName = `reel_${profile.id}_${timestamp}.mp4`;
      
      const { data: uploadData, error: uploadError } = await storage.uploadFile(
        videoUri,
        fileName,
        'video/mp4'
      );

      if (uploadError) throw uploadError;

      // Extract hashtags from caption
      const extractedHashtags = extractHashtags(caption);
      const allHashtags = [...extractedHashtags, ...hashtags.split(' ').filter(t => t.startsWith('#')).map(t => t.substring(1))];

      // Create post with type 'reel'
      const postData = {
        user_id: profile.id,
        media_url: uploadData.publicUrl,
        type: 'reel',
        caption: caption.trim() || null,
        location: location.trim() || null,
        hashtags: allHashtags.length > 0 ? allHashtags : null,
        duration: Math.round(editingData.trimEnd - editingData.trimStart),
        metadata: {
          ...editingData,
          taggedUsers,
        },
      };

      const { data: post, error: postError } = await database.createPost(postData);

      if (postError) throw postError;

      Alert.alert('Success', 'Reel uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('Main', { screen: 'Profile' });
          },
        },
      ]);
    } catch (error) {
      console.error('Upload reel error:', error);
      Alert.alert('Error', 'Failed to upload reel. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeTag = (index) => {
    setTaggedUsers(taggedUsers.filter((_, i) => i !== index));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Reel</Text>
        <TouchableOpacity
          onPress={handleUpload}
          disabled={uploading}
          style={[styles.shareBtn, uploading && styles.shareBtnDisabled]}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text style={styles.shareBtnText}>Share</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Video Preview */}
        <View style={styles.videoPreview}>
          <Video
            source={{ uri: videoUri }}
            style={styles.video}
            resizeMode="cover"
            shouldPlay
            isLooping
            isMuted
          />
          <View style={styles.videoOverlay}>
            <Ionicons name="play-circle" size={40} color="rgba(255, 255, 255, 0.8)" />
          </View>
        </View>

        {/* Caption Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Caption</Text>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            placeholderTextColor={COLORS.gray[500]}
            value={caption}
            onChangeText={setCaption}
            multiline
            maxLength={2200}
          />
          <Text style={styles.charCount}>{caption.length}/2200</Text>
        </View>

        {/* Hashtags */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Hashtags</Text>
            <Text style={styles.sectionHint}>Increase visibility</Text>
          </View>
          <TextInput
            style={styles.input}
            placeholder="#trending #viral #fyp"
            placeholderTextColor={COLORS.gray[500]}
            value={hashtags}
            onChangeText={setHashtags}
          />
        </View>

        {/* Tag People */}
        <TouchableOpacity style={styles.option}>
          <View style={styles.optionLeft}>
            <Ionicons name="person-add" size={22} color={COLORS.white} />
            <Text style={styles.optionText}>Tag people</Text>
          </View>
          <View style={styles.optionRight}>
            {taggedUsers.length > 0 && (
              <Text style={styles.tagCount}>{taggedUsers.length}</Text>
            )}
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />
          </View>
        </TouchableOpacity>

        {/* Tagged Users List */}
        {taggedUsers.length > 0 && (
          <View style={styles.taggedList}>
            {taggedUsers.map((user, index) => (
              <View key={index} style={styles.taggedUser}>
                <Text style={styles.taggedUserName}>@{user}</Text>
                <TouchableOpacity onPress={() => removeTag(index)}>
                  <Ionicons name="close-circle" size={20} color={COLORS.gray[500]} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <TouchableOpacity style={styles.locationInput}>
            <Ionicons name="location" size={20} color={COLORS.gray[400]} />
            <TextInput
              style={styles.locationText}
              placeholder="Add location"
              placeholderTextColor={COLORS.gray[500]}
              value={location}
              onChangeText={setLocation}
            />
          </TouchableOpacity>
        </View>

        {/* Privacy & Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsTitle}>Settings</Text>

          <TouchableOpacity style={styles.settingOption}>
            <View style={styles.optionLeft}>
              <Ionicons name="people" size={22} color={COLORS.white} />
              <Text style={styles.optionText}>Who can view</Text>
            </View>
            <View style={styles.optionRight}>
              <Text style={styles.settingValue}>Everyone</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingOption}>
            <View style={styles.optionLeft}>
              <Ionicons name="chatbubble" size={22} color={COLORS.white} />
              <Text style={styles.optionText}>Allow comments</Text>
            </View>
            <View style={styles.optionRight}>
              <View style={styles.toggle}>
                <View style={styles.toggleActive} />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingOption}>
            <View style={styles.optionLeft}>
              <Ionicons name="download" size={22} color={COLORS.white} />
              <Text style={styles.optionText}>Allow downloads</Text>
            </View>
            <View style={styles.optionRight}>
              <View style={styles.toggle}>
                <View style={styles.toggleActive} />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingOption}>
            <View style={styles.optionLeft}>
              <Ionicons name="musical-notes" size={22} color={COLORS.white} />
              <Text style={styles.optionText}>Show audio in feed</Text>
            </View>
            <View style={styles.optionRight}>
              <View style={styles.toggle}>
                <View style={styles.toggleActive} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  headerBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  shareBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: COLORS.primary.violet,
    borderRadius: 20,
  },
  shareBtnDisabled: {
    opacity: 0.5,
  },
  shareBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  content: {
    flex: 1,
  },
  videoPreview: {
    width: 120,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.gray[900],
    margin: 16,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 12,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.gray[500],
  },
  captionInput: {
    fontSize: 15,
    color: COLORS.white,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: COLORS.gray[500],
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  input: {
    fontSize: 15,
    color: COLORS.white,
    paddingVertical: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.white,
  },
  tagCount: {
    fontSize: 14,
    color: COLORS.primary.violet,
    fontWeight: '600',
  },
  taggedList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  taggedUser: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.gray[800],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  taggedUserName: {
    fontSize: 14,
    color: COLORS.white,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.white,
  },
  settingsSection: {
    paddingTop: 24,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  settingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  settingValue: {
    fontSize: 14,
    color: COLORS.gray[400],
    marginRight: 8,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary.violet,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignSelf: 'flex-end',
  },
  bottomSpace: {
    height: 40,
  },
});

export default ReelCaptionScreen;
