import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Linking } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const APP_VERSION = '1.0.0';

const AboutScreen = ({ visible, onClose, darkMode = false }) => {
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    primary: '#1E40AF',
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    // Simüle edilmiş güncelleme kontrolü
    setTimeout(() => {
      setCheckingUpdate(false);
      // Gerçek uygulamada burada güncelleme kontrolü yapılır
      // Alert.alert('Güncelleme', 'Uygulamanız güncel!');
    }, 1500);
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
            <Text style={[styles.title, { color: theme.text }]}>HAKKIMIZDA</Text>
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
              {/* Uygulama Bilgileri */}
              <View style={[styles.infoCard, { backgroundColor: theme.card }]}>
                <View style={styles.appIcon}>
                  <MaterialCommunityIcons name="shield-alert" size={48} color={theme.primary} />
                </View>
                <Text style={[styles.appName, { color: theme.text }]}>Projem</Text>
                <Text style={[styles.appDescription, { color: theme.textSecondary }]}>
                  Güvenlik ve tehdit yönetim uygulaması
                </Text>
              </View>

              {/* Versiyon Bilgisi */}
              <View style={[styles.section, { backgroundColor: theme.card }]}>
                <View style={styles.sectionHeader}>
                  <MaterialCommunityIcons name="information" size={20} color={theme.primary} />
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Versiyon Bilgisi</Text>
                </View>
                <View style={styles.versionRow}>
                  <Text style={[styles.versionLabel, { color: theme.textSecondary }]}>
                    Mevcut Versiyon:
                  </Text>
                  <Text style={[styles.versionValue, { color: theme.text }]}>
                    {APP_VERSION}
                  </Text>
                </View>
                <Pressable
                  style={[styles.updateButton, { backgroundColor: theme.primary }]}
                  onPress={handleCheckUpdate}
                  disabled={checkingUpdate}
                >
                  {checkingUpdate ? (
                    <Text style={styles.updateButtonText}>Kontrol Ediliyor...</Text>
                  ) : (
                    <>
                      <MaterialCommunityIcons name="refresh" size={18} color="#FFFFFF" />
                      <Text style={styles.updateButtonText}>Güncellemeleri Kontrol Et</Text>
                    </>
                  )}
                </Pressable>
              </View>

              {/* Güncellemeler */}
              <View style={[styles.section, { backgroundColor: theme.card }]}>
                <View style={styles.sectionHeader}>
                  <MaterialCommunityIcons name="update" size={20} color={theme.primary} />
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Son Güncellemeler</Text>
                </View>
                <View style={styles.updateList}>
                  <View style={styles.updateItem}>
                    <Text style={[styles.updateVersion, { color: theme.text }]}>v1.0.0</Text>
                    <Text style={[styles.updateDate, { color: theme.textSecondary }]}>
                      {new Date().toLocaleDateString('tr-TR')}
                    </Text>
                    <Text style={[styles.updateDescription, { color: theme.textSecondary }]}>
                      • İlk sürüm yayınlandı{'\n'}
                      • Temel güvenlik özellikleri eklendi{'\n'}
                      • Harita entegrasyonu tamamlandı
                    </Text>
                  </View>
                </View>
              </View>

              {/* Geliştirici Bilgileri */}
              <View style={[styles.section, { backgroundColor: theme.card }]}>
                <View style={styles.sectionHeader}>
                  <MaterialCommunityIcons name="code-tags" size={20} color={theme.primary} />
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>Geliştirici</Text>
                </View>
                <Text style={[styles.developerText, { color: theme.textSecondary }]}>
                  Bu uygulama React Native ve Expo ile geliştirilmiştir.
                </Text>
              </View>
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
  infoCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 12,
    marginBottom: 16,
  },
  appIcon: {
    marginBottom: 12,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 14,
    textAlign: 'center',
  },
  section: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  versionLabel: {
    fontSize: 14,
  },
  versionValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginTop: 8,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  updateList: {
    marginTop: 8,
  },
  updateItem: {
    marginBottom: 16,
  },
  updateVersion: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  updateDate: {
    fontSize: 12,
    marginBottom: 8,
  },
  updateDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
  developerText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default AboutScreen;
