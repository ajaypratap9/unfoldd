import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Dimensions,
  PanResponder,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

const FONT_FAMILIES = [
  { name: 'Default', value: 'System' },
  { name: 'Bold', value: 'System', weight: 'bold' },
  { name: 'Italic', value: 'System', style: 'italic' },
  { name: 'Bold Italic', value: 'System', weight: 'bold', style: 'italic' },
  { name: 'Serif', value: 'serif' },
  { name: 'Monospace', value: 'monospace' },
  { name: 'Cursive', value: 'cursive' },
  { name: 'Fantasy', value: 'fantasy' },
  { name: 'Condensed', value: 'sans-serif-condensed' },
  { name: 'Thin', value: 'sans-serif-thin' },
];

const TEXT_COLORS = [
  '#FFFFFF', // White
  '#000000', // Black
  '#FF0000', // Red
  '#00FF00', // Green
  '#0000FF', // Blue
  '#FFFF00', // Yellow
  '#FF00FF', // Magenta
  '#00FFFF', // Cyan
  '#FFA500', // Orange
  '#800080', // Purple
  '#FFC0CB', // Pink
  '#A52A2A', // Brown
];

const ANIMATIONS = [
  { name: 'None', value: null },
  { name: 'Fade In', value: 'fadeIn' },
  { name: 'Slide Up', value: 'slideUp' },
  { name: 'Slide Down', value: 'slideDown' },
  { name: 'Zoom In', value: 'zoomIn' },
  { name: 'Bounce', value: 'bounce' },
  { name: 'Rotate', value: 'rotate' },
  { name: 'Flash', value: 'flash' },
];

const BACKGROUND_COLORS = [
  null, // Transparent
  '#000000',
  '#FFFFFF',
  '#FF0000',
  '#00FF00',
  '#0000FF',
  '#FFFF00',
  '#FF00FF',
  '#00FFFF',
];

const StoryUploadScreen = ({ navigation, route }) => {
  const { mediaUri, mediaType } = route.params;
  const { profile } = useAuth();

  const [textContent, setTextContent] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textFont, setTextFont] = useState(FONT_FAMILIES[0]);
  const [textAnimation, setTextAnimation] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState(null);
  const [showTextInput, setShowTextInput] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showAnimationPicker, setShowAnimationPicker] = useState(false);
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Text position state
  const [textPosition, setTextPosition] = useState({ x: width / 2 - 100, y: height / 2 - 50 });
  const pan = useRef(new Animated.ValueXY(textPosition)).current;

  // Pan responder for dragging text
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        const newPosition = {
          x: textPosition.x + gesture.dx,
          y: textPosition.y + gesture.dy,
        };
        setTextPosition(newPosition);
        pan.setOffset(newPosition);
        pan.setValue({ x: 0, y: 0 });
      },
    })
  ).current;

  const handleUploadStory = async () => {
    if (uploading) return;

    try {
      setUploading(true);

      // Debug: Check if function exists
      console.log('database object:', database);
      console.log('createStory function:', database.createStory);

      // Prepare story data
      const storyData = {
        user_id: profile.id,
        media_url: mediaUri,
        media_type: mediaType,
        duration: mediaType === 'image' ? 5 : 15,
        text_content: textContent || null,
        text_color: textColor,
        text_font: textFont.name,
        text_position: textContent ? textPosition : null,
        text_animation: textAnimation,
        background_color: backgroundColor, // Temporarily removed - add back after running migration
      };

      const { data, error } = await database.createStory(storyData);

      if (error) throw error;

      Alert.alert('Success', 'Story uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } catch (error) {
      console.error('Upload story error:', error);
      Alert.alert('Error', 'Failed to upload story. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const getTextStyle = () => {
    return {
      color: textColor,
      fontFamily: textFont.value,
      fontWeight: textFont.weight || 'normal',
      fontStyle: textFont.style || 'normal',
      fontSize: 28,
      textAlign: 'center',
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 2, height: 2 },
      textShadowRadius: 4,
    };
  };

  return (
    <View style={styles.container}>
      {/* Media Background */}
      <View style={styles.mediaContainer}>
        {mediaType === 'image' ? (
          <Image source={{ uri: mediaUri }} style={styles.media} resizeMode="cover" />
        ) : (
          <Video
            source={{ uri: mediaUri }}
            style={styles.media}
            resizeMode="cover"
            shouldPlay
            isLooping
            isMuted
          />
        )}
        
        {/* Background Color Overlay */}
        {backgroundColor && (
          <View style={[styles.backgroundOverlay, { backgroundColor: backgroundColor + '80' }]} />
        )}

        {/* Draggable Text */}
        {textContent && (
          <Animated.View
            style={[
              styles.textContainer,
              {
                transform: [{ translateX: pan.x }, { translateY: pan.y }],
                left: textPosition.x,
                top: textPosition.y,
              },
            ]}
            {...panResponder.panHandlers}
          >
            <Text style={getTextStyle()}>{textContent}</Text>
          </Animated.View>
        )}
      </View>

      {/* Top Controls */}
      <View style={styles.topControls}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.controlButton}>
          <Ionicons name="close" size={30} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setShowTextInput(!showTextInput)}
          style={styles.controlButton}
        >
          <Ionicons name="text" size={28} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolsContainer}
        >
          {textContent && (
            <>
              <TouchableOpacity
                style={styles.toolButton}
                onPress={() => setShowFontPicker(!showFontPicker)}
              >
                <Ionicons name="text-outline" size={24} color={COLORS.white} />
                <Text style={styles.toolLabel}>Font</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolButton}
                onPress={() => setShowColorPicker(!showColorPicker)}
              >
                <View style={[styles.colorPreview, { backgroundColor: textColor }]} />
                <Text style={styles.toolLabel}>Color</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolButton}
                onPress={() => setShowAnimationPicker(!showAnimationPicker)}
              >
                <Ionicons name="flash-outline" size={24} color={COLORS.white} />
                <Text style={styles.toolLabel}>Animation</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.toolButton}
            onPress={() => setShowBackgroundPicker(!showBackgroundPicker)}
          >
            <Ionicons name="color-palette-outline" size={24} color={COLORS.white} />
            <Text style={styles.toolLabel}>Background</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Upload Button */}
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handleUploadStory}
          disabled={uploading}
        >
          <LinearGradient
            colors={COLORS.gradients.primary}
            style={styles.uploadGradient}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <>
                <Ionicons name="arrow-forward" size={24} color={COLORS.white} />
                <Text style={styles.uploadText}>Share Story</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Text Input Modal */}
      {showTextInput && (
        <View style={styles.inputModal}>
          <TextInput
            style={styles.textInput}
            placeholder="Type something..."
            placeholderTextColor={COLORS.gray[500]}
            value={textContent}
            onChangeText={setTextContent}
            multiline
            autoFocus
          />
          <TouchableOpacity
            onPress={() => setShowTextInput(false)}
            style={styles.doneButton}
          >
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Font Picker */}
      {showFontPicker && (
        <View style={styles.pickerModal}>
          <Text style={styles.pickerTitle}>Choose Font</Text>
          <ScrollView>
            {FONT_FAMILIES.map((font) => (
              <TouchableOpacity
                key={font.name}
                style={[
                  styles.pickerItem,
                  textFont.name === font.name && styles.pickerItemActive,
                ]}
                onPress={() => {
                  setTextFont(font);
                  setShowFontPicker(false);
                }}
              >
                <Text
                  style={[
                    styles.pickerItemText,
                    {
                      fontFamily: font.value,
                      fontWeight: font.weight || 'normal',
                      fontStyle: font.style || 'normal',
                    },
                  ]}
                >
                  {font.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Color Picker */}
      {showColorPicker && (
        <View style={styles.pickerModal}>
          <Text style={styles.pickerTitle}>Choose Color</Text>
          <View style={styles.colorGrid}>
            {TEXT_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorItem,
                  { backgroundColor: color },
                  textColor === color && styles.colorItemActive,
                ]}
                onPress={() => {
                  setTextColor(color);
                  setShowColorPicker(false);
                }}
              >
                {textColor === color && (
                  <Ionicons name="checkmark" size={24} color={color === '#FFFFFF' ? '#000' : '#FFF'} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Animation Picker */}
      {showAnimationPicker && (
        <View style={styles.pickerModal}>
          <Text style={styles.pickerTitle}>Choose Animation</Text>
          <ScrollView>
            {ANIMATIONS.map((animation) => (
              <TouchableOpacity
                key={animation.name}
                style={[
                  styles.pickerItem,
                  textAnimation === animation.value && styles.pickerItemActive,
                ]}
                onPress={() => {
                  setTextAnimation(animation.value);
                  setShowAnimationPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{animation.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Background Picker */}
      {showBackgroundPicker && (
        <View style={styles.pickerModal}>
          <Text style={styles.pickerTitle}>Choose Background</Text>
          <View style={styles.colorGrid}>
            {BACKGROUND_COLORS.map((color, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.colorItem,
                  color ? { backgroundColor: color } : styles.transparentItem,
                  backgroundColor === color && styles.colorItemActive,
                ]}
                onPress={() => {
                  setBackgroundColor(color);
                  setShowBackgroundPicker(false);
                }}
              >
                {backgroundColor === color && (
                  <Ionicons name="checkmark" size={24} color="#FFF" />
                )}
                {!color && <Text style={styles.transparentText}>None</Text>}
              </TouchableOpacity>
            ))}
          </View>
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
  mediaContainer: {
    flex: 1,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textContainer: {
    position: 'absolute',
    padding: SPACING.md,
    maxWidth: width - 40,
  },
  topControls: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
  },
  controlButton: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
  },
  toolsContainer: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.md,
    marginBottom: SPACING.base,
  },
  toolButton: {
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  toolLabel: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  uploadButton: {
    marginHorizontal: SPACING.base,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  uploadGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.base,
    gap: SPACING.sm,
  },
  uploadText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  inputModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  textInput: {
    color: COLORS.white,
    fontSize: 24,
    textAlign: 'center',
    minHeight: 100,
  },
  doneButton: {
    alignSelf: 'center',
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary.violet,
    borderRadius: RADIUS.full,
  },
  doneText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  pickerModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.dark.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    maxHeight: height * 0.5,
  },
  pickerTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    marginBottom: SPACING.base,
  },
  pickerItem: {
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  pickerItemActive: {
    backgroundColor: COLORS.primary.violet,
  },
  pickerItemText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.base,
  },
  colorItem: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.gray[700],
  },
  colorItemActive: {
    borderColor: COLORS.white,
    borderWidth: 3,
  },
  transparentItem: {
    backgroundColor: COLORS.gray[800],
  },
  transparentText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
  },
});

export default StoryUploadScreen;
