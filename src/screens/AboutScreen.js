import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const AboutScreen = ({ navigation }) => {
  const openURL = (url) => {
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* App Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>U</Text>
          </View>
          <Text style={styles.appName}>Unfoldd</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.description}>
            Unfoldd is a social media platform designed to connect people through photos, videos, and stories. Share your moments, discover new content, and stay connected with friends and family.
          </Text>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureItem}>
            <Ionicons name="images" size={24} color={COLORS.primary.violet} />
            <Text style={styles.featureText}>Share photos and videos</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="film" size={24} color={COLORS.primary.violet} />
            <Text style={styles.featureText}>Create and watch reels</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="time" size={24} color={COLORS.primary.violet} />
            <Text style={styles.featureText}>Post stories that disappear</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="chatbubbles" size={24} color={COLORS.primary.violet} />
            <Text style={styles.featureText}>Direct messaging</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="heart" size={24} color={COLORS.primary.violet} />
            <Text style={styles.featureText}>Like and comment on posts</Text>
          </View>
        </View>

        {/* Social Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connect With Us</Text>
          <TouchableOpacity style={styles.socialLink} onPress={() => openURL('https://twitter.com/unfoldd')}>
            <Ionicons name="logo-twitter" size={24} color={COLORS.primary.violet} />
            <Text style={styles.socialText}>Twitter</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.whiteSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialLink} onPress={() => openURL('https://instagram.com/unfoldd')}>
            <Ionicons name="logo-instagram" size={24} color={COLORS.primary.violet} />
            <Text style={styles.socialText}>Instagram</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.whiteSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialLink} onPress={() => openURL('https://facebook.com/unfoldd')}>
            <Ionicons name="logo-facebook" size={24} color={COLORS.primary.violet} />
            <Text style={styles.socialText}>Facebook</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.whiteSecondary} />
          </TouchableOpacity>
        </View>

        {/* Company Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company</Text>
          <Text style={styles.infoText}>Unfoldd Inc.</Text>
          <Text style={styles.infoText}>123 Social Street</Text>
          <Text style={styles.infoText}>San Francisco, CA 94105</Text>
          <Text style={styles.infoText}>United States</Text>
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <TouchableOpacity onPress={() => openURL('mailto:support@unfoldd.app')}>
            <Text style={styles.linkText}>support@unfoldd.app</Text>
          </TouchableOpacity>
        </View>

        {/* Copyright */}
        <View style={styles.copyrightContainer}>
          <Text style={styles.copyright}>© 2025 Unfoldd Inc.</Text>
          <Text style={styles.copyright}>All rights reserved</Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 25,
    backgroundColor: COLORS.primary.violet,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#fff',
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 8,
  },
  version: {
    fontSize: 14,
    color: COLORS.whiteSecondary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: COLORS.white,
    lineHeight: 22,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  featureText: {
    fontSize: 15,
    color: COLORS.white,
    marginLeft: 16,
  },
  socialLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  socialText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.white,
    marginLeft: 16,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.whiteSecondary,
    marginBottom: 4,
  },
  linkText: {
    fontSize: 15,
    color: COLORS.primary.violet,
    textDecorationLine: 'underline',
  },
  copyrightContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  copyright: {
    fontSize: 13,
    color: COLORS.whiteSecondary,
    marginBottom: 4,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default AboutScreen;
