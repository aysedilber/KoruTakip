import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const SettingsScreen = ({ visible, onClose, onAppearancePress, onNotificationPress, onPrivacyPress, onHelpPress, onAboutPress, onLogout, darkMode = false }) => {
  const bgColor = darkMode ? '#1a1a1a' : '#F0F0F0';
  const cardBg = darkMode ? '#2a2a2a' : '#FFFFFF';
  const textColor = darkMode ? '#fff' : '#333333';
  const iconColor = darkMode ? '#ccc' : '#333';
  const borderColor = darkMode ? '#444' : '#ddd';
  const chevronColor = darkMode ? '#999' : '#999999';
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[styles.container, { backgroundColor: bgColor }]}>
          <View style={[styles.header, { borderBottomColor: borderColor }]}>
            <Text style={[styles.title, { color: textColor }]}>AYARLAR</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={textColor} />
            </Pressable>
          </View>

          <ScrollView 
            style={styles.scrollView} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Pressable style={[styles.settingsButton, { backgroundColor: cardBg }]} onPress={onAppearancePress}>
              <MaterialCommunityIcons name="palette" size={24} color={iconColor} />
              <Text style={[styles.settingsButtonText, { color: textColor }]}>Görünüm Ayarları</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color={chevronColor} />
            </Pressable>

            <Pressable style={[styles.settingsButton, { backgroundColor: cardBg }]} onPress={onNotificationPress}>
              <MaterialCommunityIcons name="bell" size={24} color={iconColor} />
              <Text style={[styles.settingsButtonText, { color: textColor }]}>Bildirim Ayarları</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color={chevronColor} />
            </Pressable>

            <Pressable style={[styles.settingsButton, { backgroundColor: cardBg }]} onPress={onPrivacyPress}>
              <MaterialCommunityIcons name="lock" size={24} color={iconColor} />
              <Text style={[styles.settingsButtonText, { color: textColor }]}>Gizlilik ve Güvenlik</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color={chevronColor} />
            </Pressable>

            <Pressable style={[styles.settingsButton, { backgroundColor: cardBg }]} onPress={onHelpPress}>
              <MaterialCommunityIcons name="help-circle" size={24} color={iconColor} />
              <Text style={[styles.settingsButtonText, { color: textColor }]}>Yardım ve Destek</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color={chevronColor} />
            </Pressable>

            <Pressable style={[styles.settingsButton, { backgroundColor: cardBg }]} onPress={onAboutPress}>
              <MaterialCommunityIcons name="file-document" size={24} color={iconColor} />
              <Text style={[styles.settingsButtonText, { color: textColor }]}>Hakkımızda</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color={chevronColor} />
            </Pressable>
          </ScrollView>

          <Pressable style={[styles.logoutButton, { backgroundColor: cardBg }]} onPress={onLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#FF0000" />
            <Text style={styles.logoutButtonText}>Çıkış</Text>
          </Pressable>
        </View>
      </Pressable>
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
    backgroundColor: '#F0F0F0',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  closeButton: {
    padding: 5,
  },
  scrollView: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 10,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    gap: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  settingsButtonText: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    margin: 20,
    marginTop: 10,
    gap: 15,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  logoutButtonText: {
    fontSize: 16,
    color: '#FF0000',
    fontWeight: '600',
  },
});

export default SettingsScreen;

