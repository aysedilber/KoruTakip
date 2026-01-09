import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const HelpSupportScreen = ({ visible, onClose, darkMode = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    input: darkMode ? '#333333' : '#FFFFFF',
    primary: '#1E40AF',
    error: '#EF4444',
  };

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Ad soyad zorunludur';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-posta zorunludur';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Konu zorunludur';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Mesaj zorunludur';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Mesaj en az 10 karakter olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Simüle edilmiş form gönderme
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert(
        'Başarılı',
        'Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.',
        [
          {
            text: 'Tamam',
            onPress: () => {
              setFormData({ name: '', email: '', subject: '', message: '' });
              setErrors({});
              onClose();
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Hata', 'Mesaj gönderilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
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
            <Text style={[styles.title, { color: theme.text }]}>YARDIM VE DESTEK</Text>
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
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                Sorularınız, önerileriniz veya sorunlarınız için bizimle iletişime geçin.
              </Text>

              {/* İletişim Formu */}
              <View style={[styles.formCard, { backgroundColor: theme.card }]}>
                {/* Ad Soyad */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Ad Soyad <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.name ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.name}
                    onChangeText={(text) => updateField('name', text)}
                    placeholder="Adınız ve soyadınız"
                    placeholderTextColor={theme.textSecondary}
                  />
                  {errors.name && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.name}
                    </Text>
                  )}
                </View>

                {/* E-posta */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    E-posta <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.email ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.email}
                    onChangeText={(text) => updateField('email', text)}
                    placeholder="E-posta adresiniz"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  {errors.email && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.email}
                    </Text>
                  )}
                </View>

                {/* Konu */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Konu <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.subject ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.subject}
                    onChangeText={(text) => updateField('subject', text)}
                    placeholder="Mesaj konusu"
                    placeholderTextColor={theme.textSecondary}
                  />
                  {errors.subject && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.subject}
                    </Text>
                  )}
                </View>

                {/* Mesaj */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Mesaj <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      styles.textArea,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.message ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.message}
                    onChangeText={(text) => updateField('message', text)}
                    placeholder="Mesajınızı buraya yazın..."
                    placeholderTextColor={theme.textSecondary}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                  />
                  {errors.message && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.message}
                    </Text>
                  )}
                </View>

                {/* Gönder Butonu */}
                <Pressable
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor: theme.primary,
                      opacity: loading ? 0.5 : 1,
                    },
                  ]}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="send" size={18} color="#FFFFFF" />
                      <Text style={styles.submitButtonText}>Gönder</Text>
                    </>
                  )}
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
  description: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  formCard: {
    padding: 16,
    borderRadius: 12,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 15,
  },
  errorText: {
    fontSize: 12,
    marginTop: 5,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HelpSupportScreen;
