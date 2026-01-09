import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Switch, Alert } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_SETTINGS_KEY = '@notificationSettings';

const NotificationSettingsScreen = ({ visible, onClose, darkMode = false }) => {
  const [settings, setSettings] = useState({
    pushNotifications: true,
    lockScreenContent: 'readable', // 'readable' veya 'hidden'
    notificationSound: 'default',
    importantAlerts: true,
    reminders: true,
    infoNotifications: true,
  });
  const [initialSettings, setInitialSettings] = useState(null);

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    primary: '#1E40AF',
  };

  const sounds = [
    { label: 'Varsayılan', value: 'default' },
    { label: 'Yumuşak', value: 'soft' },
    { label: 'Yüksek', value: 'loud' },
    { label: 'Sessiz', value: 'silent' },
  ];

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);


  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
      if (saved) {
        const loadedSettings = JSON.parse(saved);
        setSettings(loadedSettings);
        setInitialSettings(loadedSettings);
      } else {
        setInitialSettings({ ...settings });
      }
    } catch (error) {
      console.error('Ayarlar yüklenirken hata:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
      setInitialSettings(newSettings);
    } catch (error) {
      console.error('Ayarlar kaydedilirken hata:', error);
      Alert.alert('Hata', 'Ayarlar kaydedilirken bir hata oluştu');
    }
  };

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const toggleSetting = (key) => {
    updateSetting(key, !settings[key]);
  };

  const changeSound = (sound) => {
    updateSetting('notificationSound', sound);
  };

  const changeLockScreenContent = (value) => {
    updateSetting('lockScreenContent', value);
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
            <Text style={[styles.title, { color: theme.text }]}>BİLDİRİM AYARLARI</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView 
            style={styles.scrollView} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              {/* Bildirimler */}
              <View style={[styles.settingItem, { backgroundColor: theme.card }]}>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: theme.text }]}>
                    Bildirimler
                  </Text>
                  <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
                    Bildirimleri aç/kapat
                  </Text>
                </View>
                <Switch
                  value={settings.pushNotifications}
                  onValueChange={() => toggleSetting('pushNotifications')}
                  trackColor={{ false: theme.border, true: '#1E40AF' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {/* Bildirim Sesi */}
              <View style={[styles.settingItem, { backgroundColor: theme.card }]}>
                <Text style={[styles.settingTitle, { color: theme.text }]}>
                  Bildirim Sesi
                </Text>
                <View style={styles.soundOptions}>
                  {sounds.map((sound) => (
                    <Pressable
                      key={sound.value}
                      onPress={() => changeSound(sound.value)}
                      style={[
                        styles.soundOption,
                        {
                          backgroundColor:
                            settings.notificationSound === sound.value
                              ? theme.primary
                              : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.soundOptionText,
                          {
                            color:
                              settings.notificationSound === sound.value
                                ? '#FFFFFF'
                                : theme.text,
                          },
                        ]}
                      >
                        {sound.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Mesaj Görünümü */}
              <View style={[styles.settingItem, { backgroundColor: theme.card }]}>
                <Text style={[styles.settingTitle, { color: theme.text, marginBottom: 12 }]}>
                  Mesaj Görünümü
                </Text>
                <Text style={[styles.settingDescription, { color: theme.textSecondary, marginBottom: 12 }]}>
                  Ekran kilitliyken mesajın içeriği okunabilsin mi?
                </Text>
                <View style={styles.optionContainer}>
                  <Pressable
                    onPress={() => changeLockScreenContent('readable')}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor:
                          settings.lockScreenContent === 'readable'
                            ? theme.primary
                            : theme.border,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={settings.lockScreenContent === 'readable' ? 'check-circle' : 'circle-outline'}
                      size={20}
                      color={settings.lockScreenContent === 'readable' ? '#FFFFFF' : theme.text}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color:
                            settings.lockScreenContent === 'readable' ? '#FFFFFF' : theme.text,
                        },
                      ]}
                    >
                      Okunabilsin
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => changeLockScreenContent('hidden')}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor:
                          settings.lockScreenContent === 'hidden'
                            ? theme.primary
                            : theme.border,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={settings.lockScreenContent === 'hidden' ? 'check-circle' : 'circle-outline'}
                      size={20}
                      color={settings.lockScreenContent === 'hidden' ? '#FFFFFF' : theme.text}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color:
                            settings.lockScreenContent === 'hidden' ? '#FFFFFF' : theme.text,
                        },
                      ]}
                    >
                      Okunamasın
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Bildirim Türleri */}
              {settings.pushNotifications && (
                <View style={[styles.settingItem, { backgroundColor: theme.card }]}>
                  <Text style={[styles.settingTitle, { color: theme.text, marginBottom: 16 }]}>
                    Bildirim Türleri
                  </Text>

                  {/* Önemli Uyarılar */}
                  <View style={styles.toggleRow}>
                    <View style={styles.toggleInfo}>
                      <Text style={[styles.toggleTitle, { color: theme.text }]}>
                        Önemli Uyarılar
                      </Text>
                      <Text style={[styles.toggleDescription, { color: theme.textSecondary }]}>
                        Kritik güvenlik uyarıları ve tehdit bildirimleri
                      </Text>
                    </View>
                    <Switch
                      value={settings.importantAlerts}
                      onValueChange={() => toggleSetting('importantAlerts')}
                      trackColor={{ false: theme.border, true: '#1E40AF' }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  {/* Hatırlatmalar */}
                  <View style={styles.toggleRow}>
                    <View style={styles.toggleInfo}>
                      <Text style={[styles.toggleTitle, { color: theme.text }]}>
                        Hatırlatmalar
                      </Text>
                      <Text style={[styles.toggleDescription, { color: theme.textSecondary }]}>
                        Zamanlanmış hatırlatmalar ve görev bildirimleri
                      </Text>
                    </View>
                    <Switch
                      value={settings.reminders}
                      onValueChange={() => toggleSetting('reminders')}
                      trackColor={{ false: theme.border, true: '#1E40AF' }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  {/* Bilgilendirme Bildirimleri */}
                  <View style={styles.toggleRow}>
                    <View style={styles.toggleInfo}>
                      <Text style={[styles.toggleTitle, { color: theme.text }]}>
                        Bilgilendirme Bildirimleri
                      </Text>
                      <Text style={[styles.toggleDescription, { color: theme.textSecondary }]}>
                        Genel bilgilendirme ve güncelleme bildirimleri
                      </Text>
                    </View>
                    <Switch
                      value={settings.infoNotifications}
                      onValueChange={() => toggleSetting('infoNotifications')}
                      trackColor={{ false: theme.border, true: '#1E40AF' }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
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
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '85%',
    minHeight: '50%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingBottom: 20,
  },
  settingItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    marginTop: 4,
  },
  optionContainer: {
    gap: 10,
    marginTop: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 10,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  soundOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  soundOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  soundOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 16,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  toggleDescription: {
    fontSize: 12,
  },
  saveButton: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NotificationSettingsScreen;
