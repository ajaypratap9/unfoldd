import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import DeepAR from 'react-native-deepar';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const { width, height } = Dimensions.get('window');

// DeepAR Filter Effects Collection
const FILTERS = [
  {
    id: 'none',
    name: 'None',
    icon: 'close-circle-outline',
    slot: null,
    path: null,
  },
  // Beauty Filters
  {
    id: 'beauty',
    name: 'Beauty',
    icon: 'sparkles-outline',
    slot: 'effect',
    path: 'beauty',
  },
  {
    id: 'beautify',
    name: 'Beautify',
    icon: 'color-wand-outline',
    slot: 'effect',
    path: 'beautification',
  },
  {
    id: 'smooth',
    name: 'Smooth',
    icon: 'star-outline',
    slot: 'effect',
    path: 'skin_smoothing',
  },
  // Face Filters
  {
    id: 'aviators',
    name: 'Aviators',
    icon: 'glasses-outline',
    slot: 'effect',
    path: 'aviators',
  },
  {
    id: 'beard',
    name: 'Beard',
    icon: 'person-outline',
    slot: 'effect',
    path: 'beard',
  },
  {
    id: 'dalmatian',
    name: 'Dalmatian',
    icon: 'paw-outline',
    slot: 'effect',
    path: 'dalmatian',
  },
  {
    id: 'flowers',
    name: 'Flowers',
    icon: 'flower-outline',
    slot: 'effect',
    path: 'flowers',
  },
  {
    id: 'koala',
    name: 'Koala',
    icon: 'happy-outline',
    slot: 'effect',
    path: 'koala',
  },
  {
    id: 'lion',
    name: 'Lion',
    icon: 'recording-outline',
    slot: 'effect',
    path: 'lion',
  },
  {
    id: 'makeup',
    name: 'Makeup',
    icon: 'brush-outline',
    slot: 'effect',
    path: 'makeup',
  },
  {
    id: 'neon_devil_horns',
    name: 'Devil',
    icon: 'flash-outline',
    slot: 'effect',
    path: 'neon_devil_horns',
  },
  {
    id: 'pixel_hearts',
    name: 'Hearts',
    icon: 'heart-outline',
    slot: 'effect',
    path: 'pixel_hearts',
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    icon: 'color-palette-outline',
    slot: 'effect',
    path: 'rainbow',
  },
  {
    id: 'sleepy',
    name: 'Sleepy',
    icon: 'moon-outline',
    slot: 'effect',
    path: 'sleepy',
  },
  {
    id: 'snail',
    name: 'Snail',
    icon: 'ellipse-outline',
    slot: 'effect',
    path: 'snail',
  },
  {
    id: 'tiger',
    name: 'Tiger',
    icon: 'eye-outline',
    slot: 'effect',
    path: 'tiger',
  },
  {
    id: 'viking_helmet',
    name: 'Viking',
    icon: 'shield-outline',
    slot: 'effect',
    path: 'viking_helmet',
  },
  // Background Effects
  {
    id: 'background_segmentation',
    name: 'Blur BG',
    icon: 'filter-outline',
    slot: 'effect',
    path: 'background_segmentation',
  },
  {
    id: 'fire',
    name: 'Fire',
    icon: 'flame-outline',
    slot: 'effect',
    path: 'fire',
  },
  {
    id: 'snow',
    name: 'Snow',
    icon: 'snow-outline',
    slot: 'effect',
    path: 'snow',
  },
  {
    id: 'heart',
    name: 'Heart',
    icon: 'heart-outline',
    slot: 'effect',
    path: 'heart',
  },
  // Color Filters
  {
    id: 'filmcolorperfection',
    name: 'Film',
    icon: 'film-outline',
    slot: 'filter',
    path: 'filmcolorperfection',
  },
  {
    id: 'bleachbypass',
    name: 'Bleach',
    icon: 'contrast-outline',
    slot: 'filter',
    path: 'bleachbypass',
  },
  {
    id: 'drawingmanga',
    name: 'Manga',
    icon: 'book-outline',
    slot: 'filter',
    path: 'drawingmanga',
  },
  {
    id: 'tv80',
    name: 'Retro',
    icon: 'tv-outline',
    slot: 'filter',
    path: 'tv80',
  },
  // Accessories
  {
    id: 'sunglasses',
    name: 'Shades',
    icon: 'sunny-outline',
    slot: 'effect',
    path: 'sunglasses',
  },
  {
    id: 'hat',
    name: 'Hat',
    icon: 'body-outline',
    slot: 'effect',
    path: 'hat',
  },
  {
    id: 'glasses',
    name: 'Glasses',
    icon: 'glasses-outline',
    slot: 'effect',
    path: 'glasses',
  },
  {
    id: 'mustache',
    name: 'Mustache',
    icon: 'man-outline',
    slot: 'effect',
    path: 'mustache',
  },
  // Fun Effects
  {
    id: 'crystal_ball',
    name: 'Crystal',
    icon: 'radio-button-on-outline',
    slot: 'effect',
    path: 'crystal_ball',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    icon: 'planet-outline',
    slot: 'effect',
    path: 'galaxy',
  },
  {
    id: 'hope',
    name: 'Hope',
    icon: 'star-outline',
    slot: 'effect',
    path: 'hope',
  },
  {
    id: 'angrycat',
    name: 'Angry Cat',
    icon: 'paw-outline',
    slot: 'effect',
    path: 'angrycat',
  },
];

const DeepARCameraScreen = ({ navigation, route }) => {
  const { forStory } = route.params || {};
  const [facing, setFacing] = useState('front'); // DeepAR works best with front camera
  const [flash, setFlash] = useState(false);
  const [mode, setMode] = useState('photo');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [showFilters, setShowFilters] = useState(true);
  const deepARRef = useRef(null);

  useEffect(() => {
    // Initialize DeepAR
    if (deepARRef.current) {
      deepARRef.current.initialize();
    }

    return () => {
      // Cleanup
      if (deepARRef.current) {
        deepARRef.current.shutdown();
      }
    };
  }, []);

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: !forStory,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const media = result.assets[0];
        const mediaType = media.type === 'video' ? 'video' : 'image';
        
        if (forStory) {
          navigation.navigate('StoryUpload', {
            mediaUri: media.uri,
            mediaType: mediaType,
          });
        } else if (mediaType === 'video') {
          navigation.navigate('ReelEditor', {
            videoUri: media.uri,
          });
        } else {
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

  const applyFilter = (filter) => {
    setSelectedFilter(filter.id);
    
    if (deepARRef.current) {
      if (filter.id === 'none') {
        // Clear all effects
        deepARRef.current.switchEffect('effect', null);
        deepARRef.current.switchEffect('filter', null);
      } else {
        // Apply the filter
        deepARRef.current.switchEffect(filter.slot, filter.path);
      }
    }
  };

  const takePicture = async () => {
    if (deepARRef.current && mode === 'photo') {
      try {
        const photo = await deepARRef.current.takeScreenshot();
        
        if (forStory) {
          navigation.navigate('StoryUpload', {
            mediaUri: photo.uri,
            mediaType: 'image',
          });
        } else {
          navigation.navigate('CreatePost', { 
            media: { uri: photo.uri, type: 'image' } 
          });
        }
      } catch (error) {
        console.error('Take picture error:', error);
        Alert.alert('Error', 'Failed to capture photo');
      }
    }
  };

  const startRecording = async () => {
    if (deepARRef.current && (mode === 'video' || mode === 'reel')) {
      try {
        setIsRecording(true);
        await deepARRef.current.startVideoRecording();
        
        // Auto-stop after max duration
        const maxDuration = forStory ? 15000 : 60000; // milliseconds
        setTimeout(() => {
          if (isRecording) {
            stopRecording();
          }
        }, maxDuration);
      } catch (error) {
        console.error('Start recording error:', error);
        Alert.alert('Error', 'Failed to start recording');
        setIsRecording(false);
      }
    }
  };

  const stopRecording = async () => {
    if (deepARRef.current && isRecording) {
      try {
        const video = await deepARRef.current.stopVideoRecording();
        setIsRecording(false);
        
        if (forStory) {
          navigation.navigate('StoryUpload', {
            mediaUri: video.uri,
            mediaType: 'video',
          });
        } else {
          navigation.navigate('ReelEditor', {
            videoUri: video.uri,
          });
        }
      } catch (error) {
        console.error('Stop recording error:', error);
        Alert.alert('Error', 'Failed to stop recording');
        setIsRecording(false);
      }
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
    const newFacing = facing === 'back' ? 'front' : 'back';
    setFacing(newFacing);
    if (deepARRef.current) {
      deepARRef.current.switchCamera(newFacing);
    }
  };

  const toggleFlash = () => {
    const newFlash = !flash;
    setFlash(newFlash);
    if (deepARRef.current) {
      deepARRef.current.setFlashMode(newFlash);
    }
  };

  return (
    <View style={styles.container}>
      {/* DeepAR Camera View */}
      <DeepAR
        ref={deepARRef}
        style={styles.camera}
        apiKey="your-deepar-api-key-here" // You need to get this from DeepAR dashboard
        position={facing}
        videoWarmup={true}
      />

      {/* Top Controls */}
      <View style={styles.topControls}>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={32} color={COLORS.white} />
        </TouchableOpacity>
        
        <View style={styles.topRightControls}>
          <TouchableOpacity style={styles.flashButton} onPress={toggleFlash}>
            <Ionicons
              name={flash ? 'flash' : 'flash-off'}
              size={28}
              color={COLORS.white}
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.filterToggleButton} 
            onPress={() => setShowFilters(!showFilters)}
          >
            <Ionicons
              name={showFilters ? 'eye-off' : 'eye'}
              size={28}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Carousel */}
      {showFilters && (
        <View style={styles.filterContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
          >
            {FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterItem,
                  selectedFilter === filter.id && styles.filterItemActive,
                ]}
                onPress={() => applyFilter(filter)}
              >
                <View style={[
                  styles.filterIconContainer,
                  selectedFilter === filter.id && styles.filterIconContainerActive,
                ]}>
                  <Ionicons 
                    name={filter.icon} 
                    size={28} 
                    color={selectedFilter === filter.id ? COLORS.white : COLORS.gray[400]} 
                  />
                </View>
                <Text style={[
                  styles.filterName,
                  selectedFilter === filter.id && styles.filterNameActive,
                ]}>
                  {filter.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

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

      {/* Recording Indicator */}
      {isRecording && (
        <View style={styles.recordingIndicator}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>REC</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING['3xl'],
    paddingHorizontal: SPACING.base,
    zIndex: 10,
  },
  topRightControls: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 22,
  },
  flashButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 22,
  },
  filterToggleButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 22,
  },
  filterContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    zIndex: 9,
  },
  filterScrollContent: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.sm,
  },
  filterItem: {
    alignItems: 'center',
    marginRight: SPACING.xs,
  },
  filterIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterIconContainerActive: {
    borderColor: COLORS.primary.violet,
    backgroundColor: 'rgba(124,58,237,0.3)',
  },
  filterName: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[400],
    marginTop: SPACING.xs,
    fontWeight: FONTS.weights.medium,
  },
  filterNameActive: {
    color: COLORS.white,
    fontWeight: FONTS.weights.bold,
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
    zIndex: 10,
  },
  galleryButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 25,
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
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 25,
  },
  modeSelector: {
    position: 'absolute',
    bottom: 140,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
    zIndex: 10,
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
  recordingIndicator: {
    position: 'absolute',
    top: 100,
    right: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    zIndex: 11,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
    marginRight: SPACING.xs,
  },
  recordingText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.white,
    fontWeight: FONTS.weights.bold,
  },
});

export default DeepARCameraScreen;
