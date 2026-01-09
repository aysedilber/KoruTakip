import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Linking } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const PrivacySettingsScreen = ({ visible, onClose, darkMode = false }) => {
  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    primary: '#1E40AF',
  };

  const privacyPolicy = {
    title: 'Gizlilik Politikası',
    lastUpdated: '1 Ocak 2024',
    sections: [
      {
        title: '1. Veri Toplama',
        content:
          'Uygulamamız, hizmetlerimizi sunabilmek için belirli kişisel verileri toplar. Bu veriler arasında ad, e-posta, telefon numarası ve konum bilgileri yer alabilir.',
      },
      {
        title: '2. Veri Kullanımı',
        content:
          'Toplanan veriler, uygulamanın işlevselliğini sağlamak, güvenlik uyarıları göndermek ve kullanıcı deneyimini iyileştirmek için kullanılır.',
      },
      {
        title: '3. Veri Güvenliği',
        content:
          'Kişisel verilerinizin güvenliği bizim için önemlidir. Verileriniz şifrelenmiş olarak saklanır ve üçüncü taraflarla paylaşılmaz.',
      },
      {
        title: '4. Kullanıcı Hakları',
        content:
          'Kullanıcılar, kişisel verilerine erişme, düzeltme, silme ve itiraz etme haklarına sahiptir. Bu haklarınızı kullanmak için bizimle iletişime geçebilirsiniz.',
      },
      {
        title: '5. Çerezler',
        content:
          'Uygulamamız, kullanıcı tercihlerini hatırlamak ve deneyimi iyileştirmek için çerezler kullanabilir.',
      },
      {
        title: '6. Değişiklikler',
        content:
          'Gizlilik politikamız zaman zaman güncellenebilir. Önemli değişiklikler kullanıcılara bildirilir.',
      },
    ],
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
            <Text style={[styles.title, { color: theme.text }]}>GİZLİLİK VE GÜVENLİK</Text>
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
              {/* Gizlilik Politikası Başlık */}
              <View style={[styles.policyHeader, { backgroundColor: theme.card }]}>
                <MaterialCommunityIcons name="shield-lock" size={32} color={theme.primary} />
                <Text style={[styles.policyTitle, { color: theme.text }]}>
                  {privacyPolicy.title}
                </Text>
                <Text style={[styles.lastUpdated, { color: theme.textSecondary }]}>
                  Son Güncelleme: {privacyPolicy.lastUpdated}
                </Text>
              </View>

              {/* Gizlilik Politikası İçeriği */}
              <View style={[styles.policyContent, { backgroundColor: theme.card }]}>
                {privacyPolicy.sections.map((section, index) => (
                  <View key={index} style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                      {section.title}
                    </Text>
                    <Text style={[styles.sectionContent, { color: theme.textSecondary }]}>
                      {section.content}
                    </Text>
                  </View>
                ))}
              </View>

              {/* İletişim */}
              <View style={[styles.contactCard, { backgroundColor: theme.card }]}>
                <Text style={[styles.contactTitle, { color: theme.text }]}>
                  Sorularınız mı var?
                </Text>
                <Text style={[styles.contactText, { color: theme.textSecondary }]}>
                  Gizlilik politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz.
                </Text>
                <Pressable
                  style={[styles.contactButton, { backgroundColor: theme.primary }]}
                  onPress={() => {
                    // İletişim formuna yönlendirme
                    onClose();
                  }}
                >
                  <MaterialCommunityIcons name="email" size={18} color="#FFFFFF" />
                  <Text style={styles.contactButtonText}>İletişime Geç</Text>
                </Pressable>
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
  policyHeader: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  policyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 12,
  },
  policyContent: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    lineHeight: 22,
  },
  contactCard: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PrivacySettingsScreen;
