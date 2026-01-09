import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const MenuScreen = ({ visible, onClose, onSettingsPress, onProfilePress, onDeviceStatusPress, onFeedbackPress, onAlarmListPress, darkMode = false }) => {
  const bgColor = darkMode ? '#1a1a1a' : '#fff';
  const iconColor = darkMode ? '#fff' : '#333';
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.container, { backgroundColor: bgColor }]} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <View style={[styles.iconLine, { backgroundColor: iconColor }]} />
              <View style={[styles.iconLine, styles.iconLineShort, { backgroundColor: iconColor }]} />
              <View style={[styles.iconLine, { backgroundColor: iconColor }]} />
              <View style={[styles.iconLine, styles.iconLineShort, { backgroundColor: iconColor }]} />
              <View style={[styles.iconLine, { backgroundColor: iconColor }]} />
            </View>
          </View>

          <View style={styles.menuItems}>
            <Pressable style={[styles.menuButton, { backgroundColor: darkMode ? '#2a2a2a' : '#F5F5F5' }]} onPress={onProfilePress}>
              <MaterialCommunityIcons name="account" size={24} color={darkMode ? '#fff' : '#333'} />
              <Text style={[styles.menuButtonText, { color: darkMode ? '#fff' : '#333' }]}>Profil</Text>
            </Pressable>

            <Pressable style={[styles.menuButton, { backgroundColor: darkMode ? '#2a2a2a' : '#F5F5F5' }]} onPress={onSettingsPress}>
              <MaterialCommunityIcons name="cog" size={24} color={darkMode ? '#fff' : '#333'} />
              <Text style={[styles.menuButtonText, { color: darkMode ? '#fff' : '#333' }]}>Ayarlar</Text>
            </Pressable>

            <Pressable style={[styles.menuButton, { backgroundColor: darkMode ? '#2a2a2a' : '#F5F5F5' }]} onPress={onDeviceStatusPress}>
              <MaterialCommunityIcons name="monitor" size={24} color={darkMode ? '#fff' : '#333'} />
              <Text style={[styles.menuButtonText, { color: darkMode ? '#fff' : '#333' }]}>Cihaz Durumu</Text>
            </Pressable>

            <Pressable style={[styles.menuButton, { backgroundColor: darkMode ? '#2a2a2a' : '#F5F5F5' }]} onPress={onAlarmListPress}>
              <MaterialCommunityIcons name="bell" size={24} color={darkMode ? '#fff' : '#333'} />
              <Text style={[styles.menuButtonText, { color: darkMode ? '#fff' : '#333' }]}>Yakındaki Alarmlar</Text>
            </Pressable>

            <Pressable style={[styles.menuButton, { backgroundColor: darkMode ? '#2a2a2a' : '#F5F5F5' }]} onPress={onFeedbackPress}>
              <MaterialCommunityIcons name="information" size={24} color={darkMode ? '#fff' : '#333'} />
              <Text style={[styles.menuButtonText, { color: darkMode ? '#fff' : '#333' }]}>Alarmın Doğruluğu Hakkında Geri Dönüş</Text>
            </Pressable>
          </View>
        </Pressable>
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
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconContainer: {
    width: 40,
    height: 30,
    justifyContent: 'space-between',
  },
  iconLine: {
    width: '100%',
    height: 3,
    backgroundColor: '#333',
    borderRadius: 2,
  },
  iconLineShort: {
    width: '60%',
    alignSelf: 'flex-end',
  },
  menuItems: {
    gap: 15,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 12,
    gap: 15,
  },
  menuButtonText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
});

export default MenuScreen;

