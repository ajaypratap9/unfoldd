import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const SettingsScreen = ({ navigation }) => {
  const { signOut } = useAuth();
  const [darkMode, setDarkMode] = React.useState(true);
  const [notifications, setNotifications] = React.useState(true);
  const [privateAccount, setPrivateAccount] = React.useState(false);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
          },
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, onPress, rightElement }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color={COLORS.white} />
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {rightElement || <Ionicons name="chevron-forward" size={20} color={COLORS.gray[500]} />}
    </TouchableOpacity>
  );

  const SettingSection = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Account Settings */}
        <SettingSection title="Account">
          <SettingItem
            icon="person-outline"
            title="Edit Profile"
            onPress={() => navigation.navigate('EditProfile')}
          />
          <SettingItem
            icon="lock-closed-outline"
            title="Privacy"
            onPress={() => Alert.alert(
              'Privacy Settings',
              privateAccount ? 'Your account is private. Only approved followers can see your posts.' : 'Your account is public. Anyone can see your posts.',
              [
                { text: 'OK' },
                { text: 'Change', onPress: () => setPrivateAccount(!privateAccount) }
              ]
            )}
            rightElement={
              <Switch
                value={privateAccount}
                onValueChange={setPrivateAccount}
                trackColor={{ false: COLORS.gray[700], true: COLORS.primary.violet }}
                thumbColor={COLORS.white}
              />
            }
          />
          <SettingItem
            icon="key-outline"
            title="Change Password"
            onPress={() => navigation.navigate('ChangePassword')}
          />
        </SettingSection>

        {/* Preferences */}
        <SettingSection title="Preferences">
          <SettingItem
            icon="notifications-outline"
            title="Notifications"
            onPress={() => Alert.alert(
              'Notifications',
              notifications ? 'Notifications are enabled' : 'Notifications are disabled'
            )}
            rightElement={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: COLORS.gray[700], true: COLORS.primary.violet }}
                thumbColor={COLORS.white}
              />
            }
          />
          <SettingItem
            icon="moon-outline"
            title="Dark Mode"
            onPress={() => Alert.alert(
              'Dark Mode',
              darkMode ? 'Dark mode is enabled' : 'Dark mode is disabled'
            )}
            rightElement={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: COLORS.gray[700], true: COLORS.primary.violet }}
                thumbColor={COLORS.white}
              />
            }
          />
          <SettingItem
            icon="language-outline"
            title="Language"
            onPress={() => navigation.navigate('Language')}
          />
        </SettingSection>

        {/* Content */}
        <SettingSection title="Content">
          <SettingItem
            icon="bookmark-outline"
            title="Saved Posts"
            onPress={() => navigation.navigate('SavedPosts')}
          />
          <SettingItem
            icon="time-outline"
            title="Archive"
            onPress={() => navigation.navigate('Archive')}
          />
          <SettingItem
            icon="download-outline"
            title="Downloads"
            onPress={() => navigation.navigate('Downloads')}
          />
        </SettingSection>

        {/* Support */}
        <SettingSection title="Support">
          <SettingItem
            icon="help-circle-outline"
            title="Help Center"
            onPress={() => navigation.navigate('HelpCenter')}
          />
          <SettingItem
            icon="shield-checkmark-outline"
            title="Privacy Policy"
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
          <SettingItem
            icon="document-text-outline"
            title="Terms of Service"
            onPress={() => navigation.navigate('TermsOfService')}
          />
          <SettingItem
            icon="information-circle-outline"
            title="About"
            onPress={() => navigation.navigate('About')}
          />
        </SettingSection>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <LinearGradient
            colors={[COLORS.error, '#DC2626']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.signOutGradient}
          >
            <Ionicons name="log-out-outline" size={24} color={COLORS.white} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.version}>Version 1.0.0</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.base,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.gray[400],
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.dark.card,
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: FONTS.sizes.base,
    color: COLORS.white,
    marginLeft: SPACING.md,
  },
  signOutButton: {
    marginHorizontal: SPACING.base,
    marginTop: SPACING['2xl'],
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  signOutGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    gap: SPACING.sm,
  },
  signOutText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
  },
  version: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[600],
    textAlign: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING['2xl'],
  },
});

export default SettingsScreen;
