import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import ChangeEmailScreen from '../screens/ChangeEmailScreen';
import AccountSettingsScreen from '../screens/AccountSettingsScreen';
import DeleteAccountScreen from '../screens/DeleteAccountScreen';

const ProfileScreen = ({ visible, onClose, onLogout, darkMode = false, onProfileUpdate }) => {
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    logoutBg: '#EF4444',
    logoutText: '#FFFFFF',
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable 
          style={[styles.container, { backgroundColor: theme.background }]} 
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>PROFİL</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView 
            style={styles.scrollView} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Pressable 
              style={[styles.infoButton, { backgroundColor: theme.card }]}
              onPress={() => setShowEditProfile(true)}
            >
              <Text style={[styles.infoButtonText, { color: theme.text }]}>
                Kişisel Bilgileri Düzenle
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.infoButton, { backgroundColor: theme.card }]}
              onPress={() => setShowChangePassword(true)}
            >
              <Text style={[styles.infoButtonText, { color: theme.text }]}>
                Şifre Değiştirme
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.infoButton, { backgroundColor: theme.card }]}
              onPress={() => setShowChangeEmail(true)}
            >
              <Text style={[styles.infoButtonText, { color: theme.text }]}>
                E-Posta Değiştirme
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.infoButton, { backgroundColor: theme.card }]}
              onPress={() => setShowAccountSettings(true)}
            >
              <Text style={[styles.infoButtonText, { color: theme.text }]}>
                Hesap Değişikliği
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.infoButton, { backgroundColor: theme.card }]}
              onPress={() => setShowDeleteAccount(true)}
            >
              <Text style={[styles.infoButtonText, { color: theme.text }]}>
                Hesabı Sil
              </Text>
            </Pressable>
          </ScrollView>

          <Pressable 
            style={[styles.logoutButton, { backgroundColor: theme.logoutBg }]} 
            onPress={onLogout}
          >
            <MaterialCommunityIcons name="logout" size={24} color={theme.logoutText} />
            <Text style={[styles.logoutButtonText, { color: theme.logoutText }]}>
              OTURUMU KAPAT
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>

      {/* Edit Profile Modal */}
      <EditProfileScreen
        visible={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        onUpdate={(updatedData) => {
          if (onProfileUpdate) {
            onProfileUpdate(updatedData);
          }
          setShowEditProfile(false);
        }}
        darkMode={darkMode}
      />

      {/* Change Password Modal */}
      <ChangePasswordScreen
        visible={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        darkMode={darkMode}
      />

      {/* Change Email Modal */}
      <ChangeEmailScreen
        visible={showChangeEmail}
        onClose={() => setShowChangeEmail(false)}
        onEmailUpdated={(newEmail) => {
          if (onProfileUpdate) {
            onProfileUpdate({ email: newEmail });
          }
        }}
        darkMode={darkMode}
      />

      {/* Account Settings Modal */}
      <AccountSettingsScreen
        visible={showAccountSettings}
        onClose={() => setShowAccountSettings(false)}
        onUpdate={(updatedData) => {
          if (onProfileUpdate) {
            onProfileUpdate(updatedData);
          }
        }}
        darkMode={darkMode}
      />

      {/* Delete Account Modal */}
      <DeleteAccountScreen
        visible={showDeleteAccount}
        onClose={() => setShowDeleteAccount(false)}
        onAccountDeleted={() => {
          if (onLogout) {
            onLogout();
          }
        }}
        darkMode={darkMode}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '90%',
    minHeight: '60%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
    position: 'absolute',
    right: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 10,
  },
  infoButton: {
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  infoButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
    gap: 12,
    justifyContent: 'center',
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;


