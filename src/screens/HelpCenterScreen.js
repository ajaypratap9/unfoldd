import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const HelpCenterScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const helpTopics = [
    {
      id: '1',
      title: 'Getting Started',
      icon: 'rocket-outline',
      items: [
        'How to create an account',
        'Setting up your profile',
        'Finding friends',
        'Understanding the interface',
      ],
    },
    {
      id: '2',
      title: 'Posts & Stories',
      icon: 'images-outline',
      items: [
        'How to create a post',
        'Uploading stories',
        'Creating reels',
        'Adding filters and effects',
      ],
    },
    {
      id: '3',
      title: 'Privacy & Security',
      icon: 'shield-checkmark-outline',
      items: [
        'Privacy settings',
        'Blocking users',
        'Two-factor authentication',
        'Reporting content',
      ],
    },
    {
      id: '4',
      title: 'Messaging',
      icon: 'chatbubbles-outline',
      items: [
        'Sending messages',
        'Group chats',
        'Voice and video calls',
        'Message settings',
      ],
    },
    {
      id: '5',
      title: 'Account Management',
      icon: 'person-outline',
      items: [
        'Changing password',
        'Email verification',
        'Deactivating account',
        'Deleting account',
      ],
    },
  ];

  const renderTopic = (topic) => (
    <View key={topic.id} style={styles.topicSection}>
      <View style={styles.topicHeader}>
        <Ionicons name={topic.icon} size={24} color={COLORS.primary.violet} />
        <Text style={styles.topicTitle}>{topic.title}</Text>
      </View>
      {topic.items.map((item, index) => (
        <TouchableOpacity key={index} style={styles.helpItem}>
          <Text style={styles.helpItemText}>{item}</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.whiteSecondary} />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.whiteSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for help..."
            placeholderTextColor={COLORS.whiteSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionButton}>
            <Ionicons name="mail-outline" size={24} color={COLORS.primary.violet} />
            <Text style={styles.quickActionText}>Contact Support</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionButton}>
            <Ionicons name="document-text-outline" size={24} color={COLORS.primary.violet} />
            <Text style={styles.quickActionText}>Report a Problem</Text>
          </TouchableOpacity>
        </View>

        {/* Help Topics */}
        {helpTopics.map(renderTopic)}

        {/* Contact Info */}
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactText}>
            Email us at support@unfoldd.app
          </Text>
          <Text style={styles.contactText}>
            We typically respond within 24 hours
          </Text>
        </View>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: COLORS.white,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  quickActionButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 6,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.white,
    marginTop: 8,
    textAlign: 'center',
  },
  topicSection: {
    marginBottom: 24,
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  topicTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 12,
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.dark.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  helpItemText: {
    fontSize: 15,
    color: COLORS.white,
    flex: 1,
  },
  contactSection: {
    padding: 16,
    margin: 16,
    backgroundColor: COLORS.dark.card,
    borderRadius: 12,
    alignItems: 'center',
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: COLORS.whiteSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default HelpCenterScreen;
