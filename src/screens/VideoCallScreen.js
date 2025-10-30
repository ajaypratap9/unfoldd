import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '../context/AuthContext';
import { database, realtime } from '../services/supabase';
import { COLORS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width, height } = Dimensions.get('window');

const CALL_TIMEOUT = 45000; // 45 seconds

const VideoCallScreen = ({ navigation, route }) => {
  const { otherUser, callId, isOutgoing } = route.params;
  const { profile } = useAuth();
  
  const [callStatus, setCallStatus] = useState(isOutgoing ? 'calling' : 'ringing');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [cameraFacing, setCameraFacing] = useState('front');
  const [permission, requestPermission] = useCameraPermissions();
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callChannelRef = useRef(null);
  const timerRef = useRef(null);
  const timeoutRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    requestPermission();
    setupCallChannel();
    startPulseAnimation();
    startCallTimeout();

    return () => {
      cleanup();
    };
  }, []);

  const setupCallChannel = () => {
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

  const startCallTimeout = () => {
    timeoutRef.current = setTimeout(async () => {
      if (callStatus !== 'connected') {
        await handleCallTimeout();
      }
    }, CALL_TIMEOUT);
  };

  const handleCallTimeout = async () => {
    try {
      await database.updateCallStatus(callId, 'missed');
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        `📹 Missed video call`,
        null,
        'call_missed'
      );
    } catch (error) {
      console.error('Call timeout error:', error);
    }
    navigation.goBack();
  };

  const handleCallAccepted = () => {
    setCallStatus('connected');
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    timerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const handleCallEnded = async () => {
    if (callStatus === 'connected' && callDuration > 0) {
      const durationText = formatDuration(callDuration);
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        `📹 Video call ended • ${durationText}`,
        null,
        'call_ended'
      );
    }
    navigation.goBack();
  };

  const acceptCall = async () => {
    try {
      await database.updateCallStatus(callId, 'accepted');
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '📹 Video call started',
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
      await database.sendDirectMessage(
        profile.id,
        otherUser.id,
        '📹 Declined video call',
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
  };

  const toggleCamera = () => {
    setIsVideoOff(!isVideoOff);
  };

  const switchCamera = () => {
    setCameraFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const cleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (callChannelRef.current) {
      realtime.unsubscribe(callChannelRef.current);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No access to camera</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      {/* Remote Video (Full Screen) */}
      {callStatus === 'connected' ? (
        <View style={styles.remoteVideo}>
          {/* This would be the remote user's video stream */}
          <Image
            source={{ uri: getAvatarUrl(otherUser.avatar_url) }}
            style={styles.remoteVideoPlaceholder}
            blurRadius={20}
          />
          <View style={styles.remoteVideoOverlay}>
            <Text style={styles.remoteUserName}>{otherUser.name || otherUser.username}</Text>
          </View>
        </View>
      ) : (
        <LinearGradient
          colors={COLORS.gradients.primary}
          style={styles.remoteVideo}
        >
          <View style={styles.callingContainer}>
            <Animated.View
              style={[
                styles.avatarContainer,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Image
                source={{ uri: getAvatarUrl(otherUser.avatar_url) }}
                style={styles.avatar}
              />
            </Animated.View>
            <Text style={styles.userName}>{otherUser.name || otherUser.username}</Text>
            <Text style={styles.statusText}>
              {callStatus === 'calling' ? 'Calling...' : 'Incoming Video Call'}
            </Text>
          </View>
        </LinearGradient>
      )}

      {/* Local Video (Small window) */}
      {callStatus === 'connected' && (
        <View style={styles.localVideoContainer}>
          {!isVideoOff ? (
            <CameraView
              ref={cameraRef}
              style={styles.localVideo}
              facing={cameraFacing}
            />
          ) : (
            <View style={styles.videoOffContainer}>
              <Ionicons name="videocam-off" size={32} color={COLORS.white} />
            </View>
          )}
        </View>
      )}

      {/* Top Bar */}
      {callStatus === 'connected' && (
        <View style={styles.topBar}>
          <View style={styles.durationContainer}>
            <View style={styles.recordingDot} />
            <Text style={styles.durationText}>{formatDuration(callDuration)}</Text>
          </View>
        </View>
      )}

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {callStatus === 'ringing' ? (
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
              <Ionicons name="videocam" size={32} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.callControls}>
            {/* Mute Button */}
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

            {/* End Call Button */}
            <TouchableOpacity
              style={[styles.callButton, styles.endCallButton]}
              onPress={endCall}
            >
              <Ionicons name="call" size={32} color={COLORS.white} />
            </TouchableOpacity>

            {/* Camera Toggle Button */}
            <TouchableOpacity
              style={[styles.controlButton, isVideoOff && styles.activeControl]}
              onPress={toggleCamera}
            >
              <Ionicons
                name={isVideoOff ? 'videocam-off' : 'videocam'}
                size={28}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Additional Controls Row */}
        {callStatus === 'connected' && (
          <View style={styles.additionalControls}>
            <TouchableOpacity
              style={styles.smallControlButton}
              onPress={switchCamera}
            >
              <Ionicons name="camera-reverse" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  remoteVideo: {
    flex: 1,
  },
  remoteVideoPlaceholder: {
    width: '100%',
    height: '100%',
  },
  remoteVideoOverlay: {
    position: 'absolute',
    top: 80,
    left: 20,
  },
  remoteUserName: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  callingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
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
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
    textAlign: 'center',
  },
  statusText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  localVideoContainer: {
    position: 'absolute',
    top: 80,
    right: 20,
    width: 100,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.white,
    backgroundColor: COLORS.black,
  },
  localVideo: {
    flex: 1,
  },
  videoOffContainer: {
    flex: 1,
    backgroundColor: COLORS.gray[900],
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 15,
    paddingHorizontal: 20,
    paddingBottom: 16,
    alignItems: 'center',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    marginRight: 8,
  },
  durationText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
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
    marginBottom: 16,
  },
  additionalControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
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
  smallControlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeControl: {
    backgroundColor: COLORS.error,
  },
  errorText: {
    color: COLORS.white,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default VideoCallScreen;
