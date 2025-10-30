import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import { useAuth } from '../context/AuthContext';
import { database, realtime } from '../services/supabase';
import { COLORS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width, height } = Dimensions.get('window');

const CALL_TIMEOUT = 45000; // 45 seconds

const VoiceCallScreen = ({ navigation, route }) => {
  const { otherUser, callId, isOutgoing } = route.params;
  const { profile } = useAuth();
  
  const [callStatus, setCallStatus] = useState(isOutgoing ? 'calling' : 'ringing');
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callChannelRef = useRef(null);
  const timerRef = useRef(null);
  const timeoutRef = useRef(null);
  const soundRef = useRef(null);

  useEffect(() => {
    setupAudio();
    setupCallChannel();
    startPulseAnimation();
    startCallTimeout();

    return () => {
      cleanup();
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
      });

      // Play ringtone for outgoing call - using a reliable free ringtone
      if (isOutgoing) {
        try {
          const { sound } = await Audio.Sound.createAsync(
            // Using a reliable free ringtone from Assets Library
            require('../../assets/ringtone.mp3'),
            { shouldPlay: true, isLooping: true, volume: 0.8 }
          );
          soundRef.current = sound;
        } catch (error) {
          console.log('Using fallback ringtone URL');
          // Fallback to online ringtone
          const { sound } = await Audio.Sound.createAsync(
            { uri: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
            { shouldPlay: true, isLooping: true, volume: 0.8 }
          );
          soundRef.current = sound;
        }
      }
    } catch (error) {
      console.error('Audio setup error:', error);
    }
  };

  const startCallTimeout = () => {
    // Auto-disconnect after 45 seconds if not answered
    timeoutRef.current = setTimeout(async () => {
      if (callStatus !== 'connected') {
        await handleCallTimeout();
      }
    }, CALL_TIMEOUT);
  };

  const setupCallChannel = () => {
    // Subscribe to call status updates
    callChannelRef.current = realtime.subscribeToCall(callId, (payload) => {
      if (payload.eventType === 'UPDATE') {
        const status = payload.new.status;
        
        if (status === 'accepted') {
          handleCallAccepted();
        } else if (status === 'declined' || status === 'ended') {
          handleCallEnded();
        }
      }
    });
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleCallAccepted = async () => {
    setCallStatus('connected');
    
    // Stop ringtone
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }

    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Start call timer
    timerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const handleCallTimeout = async () => {
    try {
      await database.updateCallStatus(callId, 'missed');
      
      // Send missed call message
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        `📞 Missed ${isOutgoing ? 'call' : 'voice call'}`,
        null,
        'call_missed'
      );
    } catch (error) {
      console.error('Call timeout error:', error);
    }
    navigation.goBack();
  };

  const handleCallEnded = async () => {
    // Send call ended message with duration
    if (callStatus === 'connected' && callDuration > 0) {
      const durationText = formatDuration(callDuration);
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        `📞 Audio call ended • ${durationText}`,
        null,
        'call_ended'
      );
    }
    navigation.goBack();
  };

  const acceptCall = async () => {
    try {
      await database.updateCallStatus(callId, 'accepted');
      
      // Send call started message
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '📞 Audio call started',
        null,
        'call_started'
      );
    } catch (error) {
      console.error('Accept call error:', error);
    }
  };

  const declineCall = async () => {
    try {
      await database.updateCallStatus(callId, 'declined');
      
      // Send declined message
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '📞 Declined call',
        null,
        'call_declined'
      );
      
      navigation.goBack();
    } catch (error) {
      console.error('Decline call error:', error);
    }
  };

  const endCall = async () => {
    try {
      await database.updateCallStatus(callId, 'ended');
      await handleCallEnded();
    } catch (error) {
      console.error('End call error:', error);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // Toggle microphone in WebRTC
  };

  const cleanup = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
    }
    if (callChannelRef.current) {
      realtime.unsubscribe(callChannelRef.current);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCallStatus = () => {
    switch (callStatus) {
      case 'calling':
        return 'Calling...';
      case 'ringing':
        return 'Incoming Call';
      case 'connected':
        return formatDuration(callDuration);
      default:
        return '';
    }
  };

  return (
    <LinearGradient
      colors={COLORS.gradients.primary}
      style={styles.container}
    >
      {/* Top Section */}
      <View style={styles.topSection}>
        <Text style={styles.statusText}>{renderCallStatus()}</Text>
      </View>

      {/* Middle Section - Avatar */}
      <View style={styles.middleSection}>
        <Animated.View
          style={[
            styles.avatarContainer,
            {
              transform: [{ scale: callStatus === 'connected' ? 1 : pulseAnim }],
            },
          ]}
        >
          <Image
            source={{ uri: getAvatarUrl(otherUser.avatar_url) }}
            style={styles.avatar}
          />
        </Animated.View>
        <Text style={styles.userName}>{otherUser.name || otherUser.username}</Text>
        <Text style={styles.userStatus}>
          {callStatus === 'connected' ? 'Call in progress' : otherUser.username}
        </Text>
      </View>

      {/* Bottom Section - Controls */}
      <View style={styles.bottomSection}>
        {callStatus === 'ringing' ? (
          // Incoming call buttons
          <View style={styles.incomingCallButtons}>
            <TouchableOpacity
              style={[styles.callButton, styles.declineButton]}
              onPress={declineCall}
            >
              <Ionicons name="close" size={32} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.callButton, styles.acceptButton]}
              onPress={acceptCall}
            >
              <Ionicons name="call" size={32} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        ) : (
          // Active call controls
          <View style={styles.callControls}>
            <TouchableOpacity
              style={[styles.controlButton, isMuted && styles.activeControl]}
              onPress={toggleMute}
            >
              <Ionicons
                name={isMuted ? 'mic-off' : 'mic'}
                size={28}
                color={COLORS.white}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.callButton, styles.endCallButton]}
              onPress={endCall}
            >
              <Ionicons name="call" size={32} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="volume-high" size={28} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    paddingTop: 60,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '500',
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  userName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  userStatus: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  bottomSection: {
    paddingBottom: 60,
    paddingHorizontal: 40,
  },
  incomingCallButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  callControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  callButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: COLORS.success,
  },
  declineButton: {
    backgroundColor: COLORS.error,
  },
  endCallButton: {
    backgroundColor: COLORS.error,
    transform: [{ rotate: '135deg' }],
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeControl: {
    backgroundColor: COLORS.error,
  },
});

export default VoiceCallScreen;
