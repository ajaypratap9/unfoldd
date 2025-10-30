/**
 * Brand Colors - Unfoldd Premium Theme
 */
export const COLORS = {
  // Primary Gradients
  primary: {
    violet: '#8B5CF6',
    pink: '#EC4899',
    gold: '#F59E0B',
    cyan: '#06B6D4',
    blue: '#3B82F6',
  },

  // Base Colors
  black: '#000000',
  white: '#FFFFFF',
  
  // Grays
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Dark Theme
  dark: {
    bg: '#000000',
    card: '#1A1A1A',
    border: '#2A2A2A',
    text: '#FFFFFF',
    textSecondary: '#A0A0A0',
  },

  // Light Theme
  light: {
    bg: '#FFFFFF',
    card: '#F9FAFB',
    border: '#E5E7EB',
    text: '#111827',
    textSecondary: '#6B7280',
  },

  // Semantic Colors
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  // App Theme Colors
  background: '#000000',      // Solid black background
  surface: '#1A1A1A',         // Card/surface color
  border: '#2A2A2A',          // Border color
  text: '#FFFFFF',            // Primary text
  textLight: '#A0A0A0',       // Secondary text
  textSecondary: '#6B7280',   // Tertiary text
  whiteSecondary: '#A0A0A0',  // White secondary

  // Gradients (for LinearGradient)
  gradients: {
    primary: ['#8B5CF6', '#EC4899', '#F59E0B'],
    secondary: ['#06B6D4', '#3B82F6', '#8B5CF6'],
    sunset: ['#F59E0B', '#EC4899', '#8B5CF6'],
    ocean: ['#06B6D4', '#3B82F6', '#6366F1'],
    fire: ['#EF4444', '#F59E0B', '#FBBF24'],
  },
};

/**
 * Typography
 */
export const FONTS = {
  // Font Families (install via expo-font)
  primary: 'Outfit',
  secondary: 'Poppins',
  
  // Font Sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },

  // Font Weights
  weights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
};

/**
 * Spacing Scale
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

/**
 * Border Radius
 */
export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

/**
 * Layout Dimensions
 */
export const LAYOUT = {
  window: {
    width: 0, // Will be set dynamically
    height: 0, // Will be set dynamically
  },
  tabBarHeight: 60,
  headerHeight: 56,
  bottomSheet: {
    snapPoints: ['25%', '50%', '90%'],
  },
};

/**
 * Animation Timings
 */
export const ANIMATION = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

/**
 * Z-Index Scale
 */
export const Z_INDEX = {
  background: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  toast: 1600,
  tooltip: 1700,
};

/**
 * Shadows (iOS & Android compatible)
 */
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

/**
 * Filter Presets (100+ filters will be in separate file)
 */
export const FILTERS = {
  none: 'none',
  vivid: 'vivid',
  cool: 'cool',
  warm: 'warm',
  vintage: 'vintage',
  noir: 'noir',
  // More filters defined in filters.js
};

/**
 * App Configuration
 */
export const CONFIG = {
  app: {
    name: 'Unfoldd',
    version: '1.0.0',
    buildNumber: 1,
  },
  
  api: {
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
  },

  media: {
    maxImageSize: 10 * 1024 * 1024, // 10 MB
    maxVideoSize: 100 * 1024 * 1024, // 100 MB
    maxVideoDuration: 60, // 60 seconds for reels
    imageQuality: 0.8,
    videoQuality: 'medium',
  },

  pagination: {
    feedLimit: 20,
    commentsLimit: 50,
    messagesLimit: 100,
  },

  storage: {
    buckets: {
      avatars: 'avatars',
      posts: 'posts',
      stories: 'stories',
      messages: 'messages',
      thumbnails: 'thumbnails',
    },
  },
};

export default {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
  LAYOUT,
  ANIMATION,
  Z_INDEX,
  SHADOWS,
  FILTERS,
  CONFIG,
};
