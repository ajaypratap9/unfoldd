import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  Animated,
  PanResponder,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { database, storage } from '../services/supabase';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CreateReelScreen = ({ navigation, route }) => {
  const { videoUri } = route.params;
  const { profile } = useAuth();
  const videoRef = useRef(null);

  // Video trim state
  const [videoDuration, setVideoDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  // Text overlay state
  const [textOverlays, setTextOverlays] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [selectedTextIndex, setSelectedTextIndex] = useState(null);

  // Caption and tags
  const [caption, setCaption] = useState('');
  const [taggedUsers, setTaggedUsers] = useState([]);
  const [showTagInput, setShowTagInput] = useState(false);

  const [uploading, setUploading] = useState(false);

  const handleVideoLoad = (status) => {
    if (status.isLoaded) {
      const duration = status.durationMillis / 1000;
      setVideoDuration(duration);
      setTrimEnd(duration);
    }
  };

  const addTextOverlay = () => {
    if (currentText.trim()) {
      const newOverlay = {
        id: Date.now(),
        text: currentText,
        position: { x: SCREEN_WIDTH / 2 - 50, y: SCREEN_HEIGHT / 3 },
        color: '#FFFFFF',
        fontSize: 24,
      };
      setTextOverlays([...textOverlays, newOverlay]);
      setCurrentText('');
      setShowTextInput(false);
    }
  };

  const removeTextOverlay = (index) => {
    setTextOverlays(textOverlays.filter((_, i) => i !== index));
  };

  const createPanResponder = (index) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const updatedOverlays = [...textOverlays];
        updatedOverlays[index].position = {
          x: updatedOverlays[index].position.x + gesture.dx,
          y: updatedOverlays[index].position.y + gesture.dy,
        };
        setTextOverlays(updatedOverlays);
      },
    });
  };

  const handleUploadReel = async () => {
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

      // Create post with type 'reel'
      const postData = {
        user_id: profile.id,
        media_url: uploadData.publicUrl,
        type: 'reel',
        caption: caption.trim() || null,
        duration: Math.round(trimEnd - trimStart),
        // Store text overlays and trim data in caption or separate field
        metadata: JSON.stringify({
          textOverlays,
          trimStart,
          trimEnd,
          taggedUsers,
        }),
      };

      const { data: post, error: postError } = await database.createPost(postData);

      if (postError) throw postError;

      Alert.alert('Success', 'Reel uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Profile'),
        },
      ]);
    } catch (error) {
      console.error('Upload reel error:', error);
      Alert.alert('Error', 'Failed to upload reel. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Reel</Text>
        <TouchableOpacity onPress={handleUploadReel} disabled={uploading}>
          <Text style={[styles.uploadText, uploading && styles.uploadingText]}>
            {uploading ? 'Uploading...' : 'Share'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Video Preview */}
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            source={{ uri: videoUri }}
            style={styles.video}
            resizeMode="cover"
            shouldPlay
            isLooping
            onPlaybackStatusUpdate={handleVideoLoad}
          />

          {/* Text Overlays */}
          {textOverlays.map((overlay, index) => (
            <View
              key={overlay.id}
              style={[
                styles.textOverlay,
                {
                  left: overlay.position.x,
                  top: overlay.position.y,
                },
              ]}
              {...createPanResponder(index).panHandlers}
            >
              <Text
                style={{
                  color: overlay.color,
                  fontSize: overlay.fontSize,
                  fontWeight: 'bold',
                  textShadowColor: 'rgba(0, 0, 0, 0.75)',
                  textShadowOffset: { width: -1, height: 1 },
                  textShadowRadius: 10,
                }}
              >
                {overlay.text}
              </Text>
              <TouchableOpacity
                style={styles.removeTextBtn}
                onPress={() => removeTextOverlay(index)}
              >
                <Ionicons name="close-circle" size={20} color="#FF0000" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Video Trim Controls */}
        <View style={styles.trimSection}>
          <Text style={styles.sectionTitle}>Trim Video</Text>
          <View style={styles.trimControls}>
            <Text style={styles.trimLabel}>Start: {trimStart.toFixed(1)}s</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={videoDuration}
              value={trimStart}
              onValueChange={setTrimStart}
              minimumTrackTintColor={COLORS.primary}
              maximumTrackTintColor="#DDD"
            />
          </View>
          <View style={styles.trimControls}>
            <Text style={styles.trimLabel}>End: {trimEnd.toFixed(1)}s</Text>
            <Slider
              style={styles.slider}
              minimumValue={trimStart}
              maximumValue={videoDuration}
              value={trimEnd}
              onValueChange={setTrimEnd}
              minimumTrackTintColor={COLORS.primary}
              maximumTrackTintColor="#DDD"
            />
          </View>
          <Text style={styles.durationText}>
            Duration: {(trimEnd - trimStart).toFixed(1)}s
          </Text>
        </View>

        {/* Add Text Button */}
        <TouchableOpacity
          style={styles.addTextBtn}
          onPress={() => setShowTextInput(!showTextInput)}
        >
          <Ionicons name="text" size={24} color={COLORS.primary} />
          <Text style={styles.addTextBtnText}>Add Text</Text>
        </TouchableOpacity>

        {/* Text Input */}
        {showTextInput && (
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Enter text..."
              value={currentText}
              onChangeText={setCurrentText}
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={styles.addTextSubmit} onPress={addTextOverlay}>
              <Ionicons name="checkmark" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}

        {/* Caption Input */}
        <View style={styles.captionSection}>
          <Text style={styles.sectionTitle}>Caption</Text>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            value={caption}
            onChangeText={setCaption}
            multiline
            placeholderTextColor="#999"
          />
        </View>

        {/* Tag Users */}
        <TouchableOpacity
          style={styles.tagButton}
          onPress={() => setShowTagInput(!showTagInput)}
        >
          <Ionicons name="person-add" size={24} color={COLORS.primary} />
          <Text style={styles.tagButtonText}>Tag People</Text>
        </TouchableOpacity>

        {showTagInput && (
          <View style={styles.tagInputContainer}>
            <Text style={styles.tagHint}>
              Tagging feature will be available soon
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  uploadingText: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
  videoContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.5,
    backgroundColor: '#000',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  textOverlay: {
    position: 'absolute',
    padding: 5,
  },
  removeTextBtn: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#FFF',
    borderRadius: 10,
  },
  trimSection: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: SPACING.md,
  },
  trimControls: {
    marginBottom: SPACING.md,
  },
  trimLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  durationText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  addTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addTextBtnText: {
    fontSize: 16,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
    fontWeight: '600',
  },
  textInputContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: 16,
    color: '#000',
  },
  addTextSubmit: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 8,
    marginLeft: SPACING.sm,
  },
  captionSection: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  captionInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: 16,
    color: '#000',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  tagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
  },
  tagButtonText: {
    fontSize: 16,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
    fontWeight: '600',
  },
  tagInputContainer: {
    padding: SPACING.lg,
  },
  tagHint: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default CreateReelScreen;
