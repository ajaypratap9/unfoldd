import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { COLORS } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ReelEditorScreen = ({ navigation, route }) => {
  const { videoUri } = route.params;
  const videoRef = useRef(null);

  // Video state
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Editing state
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [selectedFilter, setSelectedFilter] = useState(null);

  // Text overlays
  const [textOverlays, setTextOverlays] = useState([]);
  const [showTextModal, setShowTextModal] = useState(false);
  const [editingTextIndex, setEditingTextIndex] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textSize, setTextSize] = useState(24);
  const [textStyle, setTextStyle] = useState('normal'); // normal, bold, italic

  // Stickers & Effects
  const [stickers, setStickers] = useState([]);
  const [showEffectsModal, setShowEffectsModal] = useState(false);

  // Active tool
  const [activeTool, setActiveTool] = useState(null); // 'cut', 'text', 'sticker', 'filter', 'speed', 'volume'

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.unloadAsync();
      }
    };
  }, []);

  const handleVideoLoad = (status) => {
    if (status.isLoaded) {
      const duration = status.durationMillis / 1000;
      setVideoDuration(duration);
      setTrimEnd(duration);
    }
    if (status.positionMillis) {
      setCurrentTime(status.positionMillis / 1000);
    }
  };

  const togglePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const seekTo = async (time) => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(time * 1000);
    }
  };

  const addTextOverlay = () => {
    if (textInput.trim()) {
      const newText = {
        id: Date.now(),
        text: textInput,
        position: { x: SCREEN_WIDTH / 2 - 75, y: SCREEN_HEIGHT / 3 },
        color: textColor,
        size: textSize,
        style: textStyle,
        startTime: currentTime,
        endTime: currentTime + 3, // Default 3 seconds
      };

      if (editingTextIndex !== null) {
        const updated = [...textOverlays];
        updated[editingTextIndex] = { ...updated[editingTextIndex], ...newText };
        setTextOverlays(updated);
        setEditingTextIndex(null);
      } else {
        setTextOverlays([...textOverlays, newText]);
      }

      setTextInput('');
      setShowTextModal(false);
    }
  };

  const removeTextOverlay = (index) => {
    setTextOverlays(textOverlays.filter((_, i) => i !== index));
  };

  const filters = [
    { name: 'None', value: null },
    { name: 'Vintage', value: 'vintage' },
    { name: 'Cool', value: 'cool' },
    { name: 'Warm', value: 'warm' },
    { name: 'Black & White', value: 'bw' },
    { name: 'Vibrant', value: 'vibrant' },
  ];

  const speeds = [
    { name: '0.5x', value: 0.5 },
    { name: '0.75x', value: 0.75 },
    { name: '1x', value: 1.0 },
    { name: '1.5x', value: 1.5 },
    { name: '2x', value: 2.0 },
  ];

  const textColors = ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    // Pass editing data to caption screen
    navigation.navigate('ReelCaption', {
      videoUri,
      editingData: {
        trimStart,
        trimEnd,
        playbackSpeed,
        volume,
        filter: selectedFilter,
        textOverlays,
        stickers,
      },
    });
  };

  const renderTextModal = () => (
    <Modal visible={showTextModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Text</Text>
            <TouchableOpacity onPress={() => setShowTextModal(false)}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.textInputField}
            placeholder="Enter text..."
            placeholderTextColor={COLORS.gray[500]}
            value={textInput}
            onChangeText={setTextInput}
            multiline
            maxLength={100}
          />

          {/* Text Size */}
          <View style={styles.optionSection}>
            <Text style={styles.optionLabel}>Size</Text>
            <Slider
              style={styles.slider}
              minimumValue={16}
              maximumValue={48}
              value={textSize}
              onValueChange={setTextSize}
              minimumTrackTintColor={COLORS.primary.violet}
              maximumTrackTintColor={COLORS.gray[700]}
            />
            <Text style={styles.valueText}>{Math.round(textSize)}px</Text>
          </View>

          {/* Text Colors */}
          <View style={styles.optionSection}>
            <Text style={styles.optionLabel}>Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorList}>
              {textColors.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorBox,
                    { backgroundColor: color },
                    textColor === color && styles.selectedColor,
                  ]}
                  onPress={() => setTextColor(color)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Text Style */}
          <View style={styles.optionSection}>
            <Text style={styles.optionLabel}>Style</Text>
            <View style={styles.styleButtons}>
              <TouchableOpacity
                style={[styles.styleBtn, textStyle === 'normal' && styles.activeStyleBtn]}
                onPress={() => setTextStyle('normal')}
              >
                <Text style={styles.styleBtnText}>Normal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.styleBtn, textStyle === 'bold' && styles.activeStyleBtn]}
                onPress={() => setTextStyle('bold')}
              >
                <Text style={[styles.styleBtnText, { fontWeight: 'bold' }]}>Bold</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.styleBtn, textStyle === 'italic' && styles.activeStyleBtn]}
                onPress={() => setTextStyle('italic')}
              >
                <Text style={[styles.styleBtnText, { fontStyle: 'italic' }]}>Italic</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.addTextBtn} onPress={addTextOverlay}>
            <Text style={styles.addTextBtnText}>Add Text</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Reel</Text>
        <TouchableOpacity onPress={handleNext} style={styles.nextBtn}>
          <Text style={styles.nextBtnText}>Next</Text>
        </TouchableOpacity>
      </View>

      {/* Video Player */}
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.video}
          resizeMode="cover"
          shouldPlay={isPlaying}
          isLooping
          volume={volume}
          rate={playbackSpeed}
          onPlaybackStatusUpdate={handleVideoLoad}
        />

        {/* Text Overlays Preview */}
        {textOverlays.map((overlay, index) => {
          const isVisible = currentTime >= overlay.startTime && currentTime <= overlay.endTime;
          if (!isVisible) return null;

          return (
            <View
              key={overlay.id}
              style={[
                styles.textOverlay,
                { left: overlay.position.x, top: overlay.position.y },
              ]}
            >
              <Text
                style={{
                  color: overlay.color,
                  fontSize: overlay.size,
                  fontWeight: overlay.style === 'bold' ? 'bold' : 'normal',
                  fontStyle: overlay.style === 'italic' ? 'italic' : 'normal',
                  textShadowColor: 'rgba(0, 0, 0, 0.75)',
                  textShadowOffset: { width: 0, height: 2 },
                  textShadowRadius: 4,
                }}
              >
                {overlay.text}
              </Text>
            </View>
          );
        })}

        {/* Play/Pause Button */}
        <TouchableOpacity style={styles.playPauseBtn} onPress={togglePlayPause}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={40}
            color="rgba(255, 255, 255, 0.9)"
          />
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <View style={styles.timeline}>
        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
        <Slider
          style={styles.timelineSlider}
          minimumValue={0}
          maximumValue={videoDuration}
          value={currentTime}
          onValueChange={seekTo}
          minimumTrackTintColor={COLORS.primary.violet}
          maximumTrackTintColor={COLORS.gray[700]}
          thumbTintColor={COLORS.white}
        />
        <Text style={styles.timeText}>{formatTime(videoDuration)}</Text>
      </View>

      {/* Tool Options */}
      {activeTool === 'cut' && (
        <View style={styles.toolPanel}>
          <Text style={styles.toolTitle}>Trim Video</Text>
          <View style={styles.trimControls}>
            <View style={styles.trimRow}>
              <Text style={styles.trimLabel}>Start:</Text>
              <Slider
                style={styles.trimSlider}
                minimumValue={0}
                maximumValue={videoDuration}
                value={trimStart}
                onValueChange={setTrimStart}
                minimumTrackTintColor={COLORS.primary.violet}
                maximumTrackTintColor={COLORS.gray[700]}
              />
              <Text style={styles.trimValue}>{formatTime(trimStart)}</Text>
            </View>
            <View style={styles.trimRow}>
              <Text style={styles.trimLabel}>End:</Text>
              <Slider
                style={styles.trimSlider}
                minimumValue={trimStart}
                maximumValue={videoDuration}
                value={trimEnd}
                onValueChange={setTrimEnd}
                minimumTrackTintColor={COLORS.primary.violet}
                maximumTrackTintColor={COLORS.gray[700]}
              />
              <Text style={styles.trimValue}>{formatTime(trimEnd)}</Text>
            </View>
          </View>
        </View>
      )}

      {activeTool === 'filter' && (
        <ScrollView horizontal style={styles.toolPanel} showsHorizontalScrollIndicator={false}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterOption,
                selectedFilter === filter.value && styles.activeFilter,
              ]}
              onPress={() => setSelectedFilter(filter.value)}
            >
              <View style={styles.filterPreview} />
              <Text style={styles.filterName}>{filter.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {activeTool === 'speed' && (
        <ScrollView horizontal style={styles.toolPanel} showsHorizontalScrollIndicator={false}>
          {speeds.map((speed) => (
            <TouchableOpacity
              key={speed.value}
              style={[
                styles.speedOption,
                playbackSpeed === speed.value && styles.activeSpeed,
              ]}
              onPress={() => {
                setPlaybackSpeed(speed.value);
                if (videoRef.current) {
                  videoRef.current.setRateAsync(speed.value, true);
                }
              }}
            >
              <Text style={styles.speedText}>{speed.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {activeTool === 'volume' && (
        <View style={styles.toolPanel}>
          <Text style={styles.toolTitle}>Volume</Text>
          <Slider
            style={styles.volumeSlider}
            minimumValue={0}
            maximumValue={1}
            value={volume}
            onValueChange={setVolume}
            minimumTrackTintColor={COLORS.primary.violet}
            maximumTrackTintColor={COLORS.gray[700]}
          />
          <Text style={styles.valueText}>{Math.round(volume * 100)}%</Text>
        </View>
      )}

      {/* Tools Bar */}
      <ScrollView horizontal style={styles.toolsBar} showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.toolBtn, activeTool === 'cut' && styles.activeToolBtn]}
          onPress={() => setActiveTool(activeTool === 'cut' ? null : 'cut')}
        >
          <MaterialCommunityIcons name="content-cut" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Cut</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toolBtn}
          onPress={() => {
            setActiveTool(null);
            setShowTextModal(true);
          }}
        >
          <Ionicons name="text" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Text</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toolBtn, activeTool === 'filter' && styles.activeToolBtn]}
          onPress={() => setActiveTool(activeTool === 'filter' ? null : 'filter')}
        >
          <Ionicons name="color-filter" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Filter</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toolBtn, activeTool === 'speed' && styles.activeToolBtn]}
          onPress={() => setActiveTool(activeTool === 'speed' ? null : 'speed')}
        >
          <Ionicons name="speedometer" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Speed</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toolBtn, activeTool === 'volume' && styles.activeToolBtn]}
          onPress={() => setActiveTool(activeTool === 'volume' ? null : 'volume')}
        >
          <Ionicons name="volume-high" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Volume</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolBtn}>
          <Ionicons name="musical-notes" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Music</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolBtn}>
          <MaterialCommunityIcons name="sticker-emoji" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Sticker</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolBtn}>
          <Ionicons name="sparkles" size={24} color={COLORS.white} />
          <Text style={styles.toolBtnText}>Effects</Text>
        </TouchableOpacity>
      </ScrollView>

      {renderTextModal()}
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
    backgroundColor: COLORS.black,
  },
  headerBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  nextBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: COLORS.primary.violet,
    borderRadius: 20,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  videoContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.5,
    backgroundColor: COLORS.gray[900],
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  textOverlay: {
    position: 'absolute',
    padding: 8,
  },
  playPauseBtn: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.dark.card,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.white,
    width: 40,
  },
  timelineSlider: {
    flex: 1,
    marginHorizontal: 8,
  },
  toolPanel: {
    maxHeight: 150,
    backgroundColor: COLORS.dark.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 12,
  },
  trimControls: {
    gap: 12,
  },
  trimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trimLabel: {
    fontSize: 14,
    color: COLORS.white,
    width: 40,
  },
  trimSlider: {
    flex: 1,
  },
  trimValue: {
    fontSize: 12,
    color: COLORS.white,
    width: 50,
  },
  filterOption: {
    alignItems: 'center',
    marginRight: 16,
  },
  filterPreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: COLORS.gray[700],
    marginBottom: 8,
  },
  activeFilter: {
    opacity: 1,
  },
  filterName: {
    fontSize: 12,
    color: COLORS.white,
  },
  speedOption: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: COLORS.gray[800],
    marginRight: 12,
  },
  activeSpeed: {
    backgroundColor: COLORS.primary.violet,
  },
  speedText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  volumeSlider: {
    width: '100%',
    marginVertical: 12,
  },
  valueText: {
    fontSize: 14,
    color: COLORS.white,
    textAlign: 'center',
    marginTop: 8,
  },
  toolsBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.dark.card,
    paddingHorizontal: 8,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
  },
  toolBtn: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 12,
  },
  activeToolBtn: {
    backgroundColor: COLORS.gray[800],
  },
  toolBtnText: {
    fontSize: 11,
    color: COLORS.white,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.dark.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
  },
  textInputField: {
    backgroundColor: COLORS.gray[800],
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.white,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  optionSection: {
    marginTop: 20,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 12,
  },
  slider: {
    width: '100%',
  },
  colorList: {
    flexDirection: 'row',
  },
  colorBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: COLORS.white,
    borderWidth: 3,
  },
  styleButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  styleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: COLORS.gray[800],
    alignItems: 'center',
  },
  activeStyleBtn: {
    backgroundColor: COLORS.primary.violet,
  },
  styleBtnText: {
    fontSize: 14,
    color: COLORS.white,
  },
  addTextBtn: {
    marginTop: 24,
    backgroundColor: COLORS.primary.violet,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addTextBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default ReelEditorScreen;
