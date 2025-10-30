import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING } from '../constants/theme';

const { width, height } = Dimensions.get('window');

// Camera Filters with CSS-like effects
const FILTERS = [
  {
    id: 'none',
    name: 'Normal',
    icon: 'close-circle-outline',
    style: null,
  },
  {
    id: 'vintage',
    name: 'Vintage',
    icon: 'film-outline',
    style: {
      opacity: 0.9,
      tintColor: '#f4a460',
    },
  },
  {
    id: 'cool',
    name: 'Cool',
    icon: 'snow-outline',
    style: {
      tintColor: '#4169e1',
      opacity: 0.3,
    },
  },
  {
    id: 'warm',
    name: 'Warm',
    icon: 'flame-outline',
    style: {
      tintColor: '#ff6347',
      opacity: 0.25,
    },
  },
  {
    id: 'bw',
    name: 'B&W',
    icon: 'contrast-outline',
    style: {
      tintColor: '#808080',
      opacity: 0.8,
    },
  },
  {
    id: 'vibrant',
    name: 'Vibrant',
    icon: 'color-palette-outline',
    style: {
      tintColor: '#ff1493',
      opacity: 0.2,
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    icon: 'partly-sunny-outline',
    style: {
      tintColor: '#ff7f50',
      opacity: 0.35,
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    icon: 'water-outline',
    style: {
      tintColor: '#20b2aa',
      opacity: 0.3,
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    icon: 'leaf-outline',
    style: {
      tintColor: '#228b22',
      opacity: 0.25,
    },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    icon: 'flower-outline',
    style: {
      tintColor: '#9370db',
      opacity: 0.3,
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    icon: 'rose-outline',
    style: {
      tintColor: '#ff69b4',
      opacity: 0.25,
    },
  },
  {
    id: 'neon',
    name: 'Neon',
    icon: 'flash-outline',
    style: {
      tintColor: '#39ff14',
      opacity: 0.2,
    },
  },
  {
    id: 'dark',
    name: 'Dark',
    icon: 'moon-outline',
    style: {
      tintColor: '#000000',
      opacity: 0.4,
    },
  },
  {
    id: 'light',
    name: 'Light',
    icon: 'sunny-outline',
    style: {
      tintColor: '#ffffff',
      opacity: 0.3,
    },
  },
  {
    id: 'sepia',
    name: 'Sepia',
    icon: 'image-outline',
    style: {
      tintColor: '#704214',
      opacity: 0.5,
    },
  },
  {
    id: 'pastel',
    name: 'Pastel',
    icon: 'brush-outline',
    style: {
      tintColor: '#ffb6c1',
      opacity: 0.25,
    },
  },
  {
    id: 'mint',
    name: 'Mint',
    icon: 'sparkles-outline',
    style: {
      tintColor: '#98ff98',
      opacity: 0.25,
    },
  },
  {
    id: 'peach',
    name: 'Peach',
    icon: 'ellipse-outline',
    style: {
      tintColor: '#ffdab9',
      opacity: 0.3,
    },
  },
  {
    id: 'coral',
    name: 'Coral',
    icon: 'radio-button-on-outline',
    style: {
      tintColor: '#ff7f50',
      opacity: 0.3,
    },
  },
  {
    id: 'sky',
    name: 'Sky',
    icon: 'cloud-outline',
    style: {
      tintColor: '#87ceeb',
      opacity: 0.3,
    },
  },
];

const EnhancedCameraScreen = ({ navigation, route }) => {
  const { forStory } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  const [mode, setMode] = useState('photo');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [showFilters, setShowFilters] = useState(true);
  const cameraRef = useRef(null);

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

  const takePicture = async () => {
    if (cameraRef.current && mode === 'photo') {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        
        if (forStory) {
          navigation.navigate('StoryUpload', {
            mediaUri: photo.uri,
            mediaType: 'image',
            filter: selectedFilter, // Pass selected filter
          });
        } else {
          navigation.navigate('CreatePost', { 
            media: { uri: photo.uri, type: 'image' },
            filter: selectedFilter, // Pass selected filter
          });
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
          maxDuration: forStory ? 15 : 60,
        });
        
        if (forStory) {
          navigation.navigate('StoryUpload', {
            mediaUri: video.uri,
            mediaType: 'video',
            filter: selectedFilter,
          });
        } else {
          navigation.navigate('ReelEditor', {
            videoUri: video.uri,
            filter: selectedFilter,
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

  const applyFilter = (filter) => {
    setSelectedFilter(filter.id);
  };

  const currentFilterStyle = FILTERS.find(f => f.id === selectedFilter)?.style;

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
      {/* Camera View */}
      <CameraView
        style={styles.camera}
        facing={facing}
        flash={flash}
        ref={cameraRef}
      >
        {/* Filter Overlay */}
        {currentFilterStyle && (
          <View 
            style={[
              styles.filterOverlay,
              { 
                backgroundColor: currentFilterStyle.tintColor,
                opacity: currentFilterStyle.opacity,
              }
            ]} 
          />
        )}

        {/* Top Controls */}
        <View style={styles.topControls}>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={32} color={COLORS.white} />
          </TouchableOpacity>
          
          <View style={styles.topRightControls}>
            <TouchableOpacity style={styles.flashButton} onPress={toggleFlash}>
              <Ionicons
                name={flash === 'off' ? 'flash-off' : 'flash'}
                size={28}
                color={COLORS.white}
              />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.filterToggleButton} 
              onPress={() => setShowFilters(!showFilters)}
            >
              <Ionicons
                name={showFilters ? 'color-filter' : 'color-filter-outline'}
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
  filterOverlay: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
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
  },
  filterScrollContent: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.xs,
  },
  filterItem: {
    alignItems: 'center',
    marginRight: SPACING.xs,
  },
  filterIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.5)',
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

export default EnhancedCameraScreen;
