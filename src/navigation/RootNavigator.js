import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleSheet, ActivityIndicator } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING } from '../constants/theme';
import { CallProvider } from '../context/CallContext';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';
import CameraScreen from '../screens/CameraScreen';
import EnhancedCameraScreen from '../screens/EnhancedCameraScreen';
import DeepARCameraScreen from '../screens/DeepARCameraScreen';
import ReelsScreen from '../screens/ReelsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ChatScreen from '../screens/ChatScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import CreateReelScreen from '../screens/CreateReelScreen';
import ConversationDetailScreen from '../screens/ConversationDetailScreen';
import NewMessageScreen from '../screens/NewMessageScreen';
import MediaPickerScreen from '../screens/MediaPickerScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import StoryUploadScreen from '../screens/StoryUploadScreen';
import StoryViewerScreen from '../screens/StoryViewerScreen';
import LanguageScreen from '../screens/LanguageScreen';
import SavedPostsScreen from '../screens/SavedPostsScreen';
import ArchiveScreen from '../screens/ArchiveScreen';
import DownloadsScreen from '../screens/DownloadsScreen';
import HelpCenterScreen from '../screens/HelpCenterScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../screens/TermsOfServiceScreen';
import AboutScreen from '../screens/AboutScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import MyPostDetailScreen from '../screens/MyPostDetailScreen';
import ReelEditorScreen from '../screens/ReelEditorScreen';
import ReelCaptionScreen from '../screens/ReelCaptionScreen';
import VoiceCallScreen from '../screens/VoiceCallScreen';
import VideoCallScreen from '../screens/VideoCallScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Configure navigation options for better performance
const screenOptions = {
  headerShown: false,
  cardStyle: { backgroundColor: COLORS.black },
  // Enable native animations
  cardStyleInterpolator: ({ current: { progress } }) => ({
    cardStyle: {
      opacity: progress,
    },
  }),
  // Optimize for performance
  gestureEnabled: true,
  gestureDirection: 'horizontal',
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 250,
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 200,
      },
    },
  },
};

/**
 * Custom Tab Bar Icon with Gradient
 */
const TabIcon = ({ focused, name, gradient }) => {
  if (gradient) {
    return (
      <View style={styles.gradientIconContainer}>
        <LinearGradient
          colors={COLORS.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientIcon}
        >
          <Ionicons name={name} size={24} color={COLORS.white} />
        </LinearGradient>
      </View>
    );
  }

  return (
    <Ionicons
      name={name}
      size={28}
      color={focused ? COLORS.white : COLORS.gray[500]}
    />
  );
};

/**
 * Main Tab Navigator
 */
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: COLORS.black,
          borderTopWidth: 1,
          borderTopColor: COLORS.dark.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: COLORS.white,
        tabBarInactiveTintColor: COLORS.gray[500],
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name={focused ? 'home' : 'home-outline'} />
          ),
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name={focused ? 'search' : 'search-outline'} />
          ),
        }}
      />
      <Tab.Screen
        name="Camera"
        component={EnhancedCameraScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name="add-circle" gradient />
          ),
        }}
      />
      <Tab.Screen
        name="Pulse"
        component={ReelsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name={focused ? 'pulse' : 'pulse-outline'} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} name={focused ? 'person' : 'person-outline'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Auth Stack Navigator
 */
const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={screenOptions}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
};

/**
 * App Stack Navigator
 */
const AppStack = () => {
  return (
    <Stack.Navigator
      screenOptions={screenOptions}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen name="Reels" component={ReelsScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="CreateReel" component={CreateReelScreen} />
      <Stack.Screen name="Conversation" component={ConversationDetailScreen} />
      <Stack.Screen name="NewMessage" component={NewMessageScreen} />
      <Stack.Screen name="MediaPicker" component={MediaPickerScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="StoryUpload" component={StoryUploadScreen} />
      <Stack.Screen name="StoryViewer" component={StoryViewerScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="SavedPosts" component={SavedPostsScreen} />
      <Stack.Screen name="Archive" component={ArchiveScreen} />
      <Stack.Screen name="Downloads" component={DownloadsScreen} />
      <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
      <Stack.Screen name="MyPostDetail" component={MyPostDetailScreen} />
      <Stack.Screen name="ReelEditor" component={ReelEditorScreen} />
      <Stack.Screen name="ReelCaption" component={ReelCaptionScreen} />
      <Stack.Screen 
        name="VoiceCall" 
        component={VoiceCallScreen}
        options={{
          presentation: 'fullScreenModal',
          gestureEnabled: false,
        }}
      />
      <Stack.Screen 
        name="VideoCall" 
        component={VideoCallScreen}
        options={{
          presentation: 'fullScreenModal',
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
};

/**
 * Root Navigator
 */
const RootNavigator = () => {
  const { isAuthenticated, loading } = useAuth();
  const [showSplash, setShowSplash] = React.useState(true);
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    // Pre-cache and prepare resources
    const prepare = async () => {
      try {
        // Wait for auth to be ready
        if (!loading) {
          setIsReady(true);
        }
      } catch (e) {
        console.warn(e);
      }
    };

    prepare();
  }, [loading]);

  if (showSplash || !isReady) {
    return (
      <SplashScreen onAnimationComplete={() => setShowSplash(false)} />
    );
  }

  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: COLORS.primary.violet,
          background: COLORS.black,
          card: COLORS.dark.card,
          text: COLORS.white,
          border: COLORS.dark.border,
          notification: COLORS.primary.pink,
        },
      }}
    >
      <CallProvider>
        {isAuthenticated ? <AppStack /> : <AuthStack />}
      </CallProvider>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  gradientIconContainer: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  gradientIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RootNavigator;
