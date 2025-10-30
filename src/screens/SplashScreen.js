import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ onAnimationComplete }) => {
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const textOpacity = useSharedValue(0);
  const textTranslateX = useSharedValue(30);
  const sloganOpacity = useSharedValue(0);

  useEffect(() => {
    startAnimation();
  }, []);

  const startAnimation = () => {
    logoOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    textOpacity.value = withDelay(300, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    textTranslateX.value = withDelay(300, withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }));
    sloganOpacity.value = withDelay(600, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    setTimeout(() => { if (onAnimationComplete) { onAnimationComplete(); } }, 1500);
  };

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateX: textTranslateX.value }],
  }));

  const sloganAnimatedStyle = useAnimatedStyle(() => ({
    opacity: sloganOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.background} />
      <View style={styles.contentWrapper}>
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.logoWrapper, logoAnimatedStyle]}>
            <MaskedView maskElement={<View style={styles.uMask}><Text style={styles.uText}>U</Text></View>}>
              <LinearGradient colors={['#FFA500', '#FF6B35', '#E91E63', '#9C27B0']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.gradientMask} />
            </MaskedView>
          </Animated.View>
          <Animated.View style={[styles.textWrapper, textAnimatedStyle]}>
            <Text style={styles.brandText}>unfoldd</Text>
          </Animated.View>
        </View>
        <Animated.View style={[styles.sloganContainer, sloganAnimatedStyle]}>
          <Text style={styles.sloganText}>
            <Text style={styles.sloganNormal}>Unfoldd </Text>
            <Text style={styles.sloganCursive}>Your Story</Text>
          </Text>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', alignItems: 'center' },
  background: { ...StyleSheet.absoluteFillObject, backgroundColor: '#1a1a2e' },
  contentWrapper: { alignItems: 'center', justifyContent: 'center' },
  logoContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  logoWrapper: { marginRight: 2 },
  uMask: { backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center' },
  uText: { fontSize: 131, fontWeight: '900', color: 'white', includeFontPadding: false, textAlignVertical: 'center' },
  gradientMask: { width: 131, height: 131 },
  textWrapper: { justifyContent: 'center', paddingTop: 8, marginLeft: -12 },
  brandText: { fontSize: 59, fontWeight: '700', color: '#FFFFFF', letterSpacing: -1, includeFontPadding: false },
  sloganContainer: { marginTop: 25, paddingHorizontal: 20 },
  sloganText: { textAlign: 'center', fontStyle: 'italic', fontSize: 18, fontWeight: '400', color: '#FFFFFF', letterSpacing: 0.5 },
  sloganNormal: { fontStyle: 'italic' },
  sloganCursive: { fontStyle: 'italic' },
});

export default SplashScreen;
