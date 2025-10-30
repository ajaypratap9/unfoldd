import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { database, storage } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';
import { useToast } from '../context/ToastContext';

const EditProfileScreen = ({ navigation }) => {
  const { profile, updateProfile } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    bio: '',
    website: '',
    avatar_url: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        website: profile.website || '',
        avatar_url: profile.avatar_url || '',
      });
    }
  }, [profile]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      toast.warning('Please grant gallery permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUploadingAvatar(true);
      toast.info('Uploading profile picture...');

      try {
        // Upload to Supabase storage
        const timestamp = Date.now();
        const fileName = `avatar_${profile.id}_${timestamp}.jpg`;
        
        const { data: uploadData, error: uploadError } = await storage.uploadFile(
          result.assets[0].uri,
          fileName,
          'image/jpeg'
        );

        if (uploadError) throw uploadError;

        // Update form data with uploaded URL
        setFormData({ ...formData, avatar_url: uploadData.publicUrl });
        toast.success('Profile picture uploaded!');
      } catch (error) {
        console.error('Avatar upload error:', error);
        toast.error('Failed to upload profile picture');
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      if (!formData.username || formData.username.length < 3) {
        toast.warning('Username must be at least 3 characters');
        return;
      }

      const updates = {
        name: formData.name,
        username: formData.username,
        bio: formData.bio,
        website: formData.website,
        avatar_url: formData.avatar_url,
      };

      // Update in database
      const { error } = await database.updateUserProfile(profile.id, updates);

      if (error) throw error;

      // Update local profile context with same updates
      await updateProfile(updates);
      
      toast.success('Profile updated successfully!');
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Ionicons 
            name="checkmark" 
            size={28} 
            color={loading ? COLORS.gray[500] : COLORS.primary.violet} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Photo */}
        <View style={styles.photoSection}>
          <TouchableOpacity onPress={pickImage} disabled={uploadingAvatar}>
            <View style={styles.avatarContainer}>
              <Image
                source={{ 
                  uri: getAvatarUrl(formData.avatar_url)
                }}
                style={styles.avatar}
              />
              <View style={styles.changePhotoOverlay}>
                {uploadingAvatar ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <Ionicons name="camera" size={24} color={COLORS.white} />
                )}
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickImage} disabled={uploadingAvatar}>
            <Text style={styles.changePhotoText}>
              {uploadingAvatar ? 'Uploading...' : 'Change Profile Photo'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Your full name"
              placeholderTextColor={COLORS.gray[500]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={formData.username}
              onChangeText={(text) => setFormData({ ...formData, username: text.toLowerCase().replace(/\s/g, '') })}
              placeholder="username"
              placeholderTextColor={COLORS.gray[500]}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.bio}
              onChangeText={(text) => setFormData({ ...formData, bio: text })}
              placeholder="Tell us about yourself..."
              placeholderTextColor={COLORS.gray[500]}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Website</Text>
            <TextInput
              style={styles.input}
              value={formData.website}
              onChangeText={(text) => setFormData({ ...formData, website: text })}
              placeholder="https://yourwebsite.com"
              placeholderTextColor={COLORS.gray[500]}
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={loading}
        >
          <LinearGradient
            colors={COLORS.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveButtonGradient}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Text>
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
  photoSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  changePhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary.violet,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.black,
  },
  changePhotoText: {
    color: COLORS.primary.violet,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    marginTop: SPACING.md,
  },
  form: {
    paddingHorizontal: SPACING.base,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginHorizontal: SPACING.base,
    marginTop: SPACING.xl,
    marginBottom: SPACING['2xl'],
  },
  saveButtonGradient: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
  },
});

export default EditProfileScreen;
