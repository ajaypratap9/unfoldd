import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { realtime } from '../services/supabase';
import { useAuth } from './AuthContext';
import IncomingCallToast from '../components/IncomingCallToast';
import { database } from '../services/supabase';

const CallContext = createContext();

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCall must be used within CallProvider');
  }
  return context;
};

export const CallProvider = ({ children }) => {
  const { profile } = useAuth();
  const navigation = useNavigation();
  const [incomingCall, setIncomingCall] = useState(null);
  const callChannelRef = useRef(null);

  useEffect(() => {
    if (!profile?.id) return;

    // Subscribe to incoming calls
    callChannelRef.current = realtime.subscribeToIncomingCalls(
      profile.id,
      handleIncomingCall
    );

    return () => {
      if (callChannelRef.current) {
        realtime.unsubscribe(callChannelRef.current);
      }
    };
  }, [profile?.id]);

  const handleIncomingCall = (payload) => {
    if (payload.eventType === 'INSERT') {
      const call = payload.new;
      
      // Only show if call is ringing
      if (call.status === 'ringing') {
        setIncomingCall(call);
        
        // Auto-dismiss after 30 seconds
        setTimeout(() => {
          if (incomingCall?.id === call.id) {
            handleDecline();
          }
        }, 30000);
      }
    }
  };

  const handleAccept = async () => {
    if (!incomingCall) return;

    try {
      await database.updateCallStatus(incomingCall.id, 'accepted');
      
      const screenName = incomingCall.call_type === 'video' ? 'VideoCall' : 'VoiceCall';
      
      // Get caller info
      const { data: callerData } = await database.getUserProfile(incomingCall.caller_id);
      
      navigation.navigate(screenName, {
        otherUser: callerData,
        callId: incomingCall.id,
        isOutgoing: false,
      });
      
      setIncomingCall(null);
    } catch (error) {
      console.error('Accept call error:', error);
    }
  };

  const handleDecline = async () => {
    if (!incomingCall) return;

    try {
      await database.updateCallStatus(incomingCall.id, 'declined');
      setIncomingCall(null);
    } catch (error) {
      console.error('Decline call error:', error);
    }
  };

  return (
    <CallContext.Provider value={{}}>
      {children}
      
      {/* Incoming Call Toast */}
      {incomingCall && (
        <IncomingCallToast
          caller={{
            id: incomingCall.caller_id,
            username: 'User', // You might want to fetch this
            name: 'User',
            avatar_url: null,
          }}
          callType={incomingCall.call_type}
          onAccept={handleAccept}
          onDecline={handleDecline}
        />
      )}
    </CallContext.Provider>
  );
};
