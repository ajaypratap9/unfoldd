import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const CameraScreen = ({ navigation, route }) => {
  const { forStory } = route.params || {}; // Check if camera opened for story
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  const [mode, setMode] = useState('photo'); // 'photo', 'video', 'reel'
  const [isRecording, setIsRecording] = useState(false);
  const cameraRef = useRef(null);

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All, // Allow both photo and video
        allowsEditing: !forStory, // Only allow editing for posts/reels
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const media = result.assets[0];
        const mediaType = media.type === 'video' ? 'video' : 'image';
        
        if (forStory) {
          // Navigate to StoryUpload screen
          navigation.navigate('StoryUpload', {
            mediaUri: media.uri,
            mediaType: mediaType,
          });
        } else if (mediaType === 'video') {
          // Video → ReelEditor screen
          navigation.navigate('ReelEditor', {
            videoUri: media.uri,
          });
        } else {
          // Photo → CreatePost screen
          navigation.navigate('CreatePost', {
            media: { uri: media.uri, type: 'image' },
          });
        }
      }
    } catch (error) {
      console.error('Pick from gallery error:', error);
      Alert.alert('Error', 'Failed to pick media from gallery');
    }
  };

  const takePicture = async () => {
    if (cameraRef.current && mode === 'photo') {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        
        if (forStory) {
          // Navigate to StoryUpload screen
          navigation.navigate('StoryUpload', {
            mediaUri: photo.uri,
            mediaType: 'image',
          });
        } else {
          // Navigate to CreatePost with the photo
          navigation.navigate('CreatePost', { media: { uri: photo.uri, type: 'image' } });
        }
      } catch (error) {
        console.error('Take picture error:', error);
        Alert.alert('Error', 'Failed to capture photo');
      }
    }
  };

  const startRecording = async () => {
    if (cameraRef.current && (mode === 'video' || mode === 'reel')) {
      try {
        setIsRecording(true);
        const video = await cameraRef.current.recordAsync({
          maxDuration: forStory ? 15 : 60, // 15 sec for stories, 60 sec for reels/posts
        });
        
        if (forStory) {
          // Navigate to StoryUpload screen
          navigation.navigate('StoryUpload', {
            mediaUri: video.uri,
            mediaType: 'video',
          });
        } else {
          // Navigate to ReelEditor screen
          navigation.navigate('ReelEditor', {
            videoUri: video.uri,
          });
        }
      } catch (error) {
        console.error('Record error:', error);
        Alert.alert('Error', 'Failed to record video');
      } finally {
        setIsRecording(false);
      }
    }
  };

  const stopRecording = () => {
    if (cameraRef.current && isRecording) {
      cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const handleCapture = () => {
    if (mode === 'photo') {
      takePicture();
    } else {
      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    }
  };

  const toggleCameraType = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const toggleFlash = () => {
    setFlash(current => (current === 'off' ? 'on' : 'off'));
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>No access to camera</Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        flash={flash}
        ref={cameraRef}
      >
        {/* Top Controls */}
        <View style={styles.topControls}>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={32} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.flashButton} onPress={toggleFlash}>
            <Ionicons
              name={flash === 'off' ? 'flash-off' : 'flash'}
              size={28}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          <TouchableOpacity style={styles.galleryButton} onPress={pickFromGallery}>
            <Ionicons name="images" size={32} color={COLORS.white} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCapture}>
            <LinearGradient
              colors={isRecording ? [COLORS.error, COLORS.error] : COLORS.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.captureButton}
            >
              <View style={[
                styles.captureButtonInner,
                isRecording && styles.captureButtonRecording
              ]} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.flipButton} onPress={toggleCameraType}>
            <Ionicons name="camera-reverse" size={32} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Mode Selector */}
        <View style={styles.modeSelector}>
          <TouchableOpacity onPress={() => setMode('photo')}>
            <Text style={[styles.modeText, mode === 'photo' && styles.modeActive]}>Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMode('video')}>
            <Text style={[styles.modeText, mode === 'video' && styles.modeActive]}>Video</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMode('reel')}>
            <Text style={[styles.modeText, mode === 'reel' && styles.modeActive]}>Reel</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  permissionText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.white,
    marginBottom: SPACING.lg,
  },
  permissionButton: {
    backgroundColor: COLORS.primary.violet,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 8,
  },
  permissionButtonText: {
    fontSize: FONTS.sizes.base,
    color: COLORS.white,
    fontWeight: FONTS.weights.semibold,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING['3xl'],
    paddingHorizontal: SPACING.base,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    position: 'absolute',
    bottom: SPACING['3xl'],
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  galleryButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.white,
  },
  captureButtonRecording: {
    borderRadius: 8,
    width: 40,
    height: 40,
  },
  flipButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeSelector: {
    position: 'absolute',
    bottom: 140,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
  },
  modeText: {
    fontSize: FONTS.sizes.base,
    color: COLORS.gray[400],
    fontWeight: FONTS.weights.medium,
  },
  modeActive: {
    color: COLORS.white,
    fontWeight: FONTS.weights.bold,
  },
});

export default CameraScreen;
