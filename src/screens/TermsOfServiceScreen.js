import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const TermsOfServiceScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.lastUpdated}>Last updated: January 1, 2025</Text>

        <Text style={styles.intro}>
          Please read these Terms of Service carefully before using Unfoldd. By accessing or using our service, you agree to be bound by these terms.
        </Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.paragraph}>
          By creating an account or using Unfoldd, you agree to these Terms of Service and our Privacy Policy. If you don't agree with any part of these terms, you may not use our service.
        </Text>

        <Text style={styles.sectionTitle}>2. Eligibility</Text>
        <Text style={styles.paragraph}>
          You must be at least 13 years old to use Unfoldd. By using our service, you represent and warrant that you meet this requirement.
        </Text>

        <Text style={styles.sectionTitle}>3. User Accounts</Text>
        <Text style={styles.paragraph}>
          You are responsible for:
        </Text>
        <Text style={styles.bulletPoint}>• Maintaining the security of your account</Text>
        <Text style={styles.bulletPoint}>• All activities that occur under your account</Text>
        <Text style={styles.bulletPoint}>• Keeping your password confidential</Text>
        <Text style={styles.bulletPoint}>• Notifying us immediately of any unauthorized use</Text>

        <Text style={styles.sectionTitle}>4. User Content</Text>
        <Text style={styles.paragraph}>
          You retain ownership of content you post on Unfoldd. However, by posting content, you grant us a worldwide, non-exclusive, royalty-free license to use, copy, reproduce, process, adapt, modify, publish, transmit, display and distribute your content.
        </Text>

        <Text style={styles.sectionTitle}>5. Prohibited Conduct</Text>
        <Text style={styles.paragraph}>
          You agree not to:
        </Text>
        <Text style={styles.bulletPoint}>• Post illegal, harmful, or offensive content</Text>
        <Text style={styles.bulletPoint}>• Harass, bully, or threaten other users</Text>
        <Text style={styles.bulletPoint}>• Impersonate others or provide false information</Text>
        <Text style={styles.bulletPoint}>• Violate intellectual property rights</Text>
        <Text style={styles.bulletPoint}>• Attempt to gain unauthorized access to our systems</Text>
        <Text style={styles.bulletPoint}>• Use automated systems to access the service</Text>
        <Text style={styles.bulletPoint}>• Spam or send unsolicited messages</Text>

        <Text style={styles.sectionTitle}>6. Content Moderation</Text>
        <Text style={styles.paragraph}>
          We reserve the right to remove any content that violates these terms or is otherwise objectionable. We may also suspend or terminate accounts that violate our policies.
        </Text>

        <Text style={styles.sectionTitle}>7. Intellectual Property</Text>
        <Text style={styles.paragraph}>
          The Unfoldd service, including its design, features, and content, is protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, or distribute our content without permission.
        </Text>

        <Text style={styles.sectionTitle}>8. Disclaimer of Warranties</Text>
        <Text style={styles.paragraph}>
          Unfoldd is provided "as is" without warranties of any kind. We do not guarantee that the service will be uninterrupted, secure, or error-free.
        </Text>

        <Text style={styles.sectionTitle}>9. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          To the fullest extent permitted by law, Unfoldd shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service.
        </Text>

        <Text style={styles.sectionTitle}>10. Changes to Terms</Text>
        <Text style={styles.paragraph}>
          We may modify these terms at any time. We will notify you of significant changes. Your continued use of Unfoldd after changes constitutes acceptance of the new terms.
        </Text>

        <Text style={styles.sectionTitle}>11. Termination</Text>
        <Text style={styles.paragraph}>
          You may delete your account at any time. We may suspend or terminate your access to Unfoldd if you violate these terms or for any other reason.
        </Text>

        <Text style={styles.sectionTitle}>12. Contact Information</Text>
        <Text style={styles.paragraph}>
          If you have questions about these Terms of Service, contact us at:
        </Text>
        <Text style={styles.contactText}>Email: legal@unfoldd.app</Text>
        <Text style={styles.contactText}>Address: Unfoldd Inc., 123 Social Street, San Francisco, CA 94105</Text>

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
    padding: 16,
  },
  lastUpdated: {
    fontSize: 13,
    color: COLORS.whiteSecondary,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  intro: {
    fontSize: 15,
    color: COLORS.white,
    lineHeight: 22,
    marginBottom: 24,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: COLORS.white,
    lineHeight: 22,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 15,
    color: COLORS.white,
    lineHeight: 24,
    paddingLeft: 12,
  },
  contactText: {
    fontSize: 14,
    color: COLORS.whiteSecondary,
    marginTop: 8,
  },
  bottomSpacing: {
    height: 40,
  },
});

export default TermsOfServiceScreen;
