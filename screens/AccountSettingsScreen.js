import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getCurrentUser, updateUserProfile } from '../services/authService';

const AccountSettingsScreen = ({ visible, onClose, darkMode = false, onUpdate }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
  });
  const [initialData, setInitialData] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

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

  useEffect(() => {
    if (visible) {
      loadUserData();
    }
  }, [visible]);

  useEffect(() => {
    if (initialData) {
      const changed =
        formData.fullName !== initialData.fullName || formData.phone !== initialData.phone;
      setHasChanges(changed);
    }
  }, [formData, initialData]);

  const loadUserData = async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        const userData = {
          fullName: user.fullName || '',
          phone: user.phone || '',
        };
        setInitialData(userData);
        setFormData(userData);
        setHasChanges(false);
        setErrors({});
      }
    } catch (error) {
      console.error('Kullanıcı verisi yükleme hatası:', error);
      Alert.alert('Hata', 'Kullanıcı bilgileri yüklenirken bir hata oluştu');
    }
  };

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Ad ve soyad zorunludur';
    } else if (!/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/.test(formData.fullName.trim())) {
      newErrors.fullName = 'Ad ve soyad sadece harf içerebilir';
    }

    if (formData.phone && !/^[0-9+\s()-]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'Geçerli bir telefon numarası giriniz';
    } else if (formData.phone && formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Telefon numarası en az 10 haneli olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    Alert.alert(
      'Onay',
      'Hesap bilgilerinizi güncellemek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Güncelle',
          onPress: async () => {
            setLoading(true);
            try {
              await updateUserProfile(formData);
              setInitialData(formData);
              setHasChanges(false);

              if (onUpdate) {
                onUpdate(formData);
              }

              Alert.alert('Başarılı', 'Hesap bilgileriniz güncellendi', [
                {
                  text: 'Tamam',
                  onPress: () => {
                    onClose();
                  },
                },
              ]);
            } catch (error) {
              console.error('Hesap güncelleme hatası:', error);
              Alert.alert('Hata', error.message || 'Hesap güncellenirken bir hata oluştu');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.content, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
              <Pressable onPress={onClose} style={styles.closeButton}>
                <MaterialCommunityIcons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.title, { color: theme.text }]}>Hesap Değişikliği</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.formContainer}>
              {/* Ad & Soyad */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Ad & Soyad <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.input,
                      color: theme.text,
                      borderColor: errors.fullName ? theme.error : theme.border,
                    },
                  ]}
                  value={formData.fullName}
                  onChangeText={(text) => updateField('fullName', text)}
                  placeholder="Ad ve soyadınızı giriniz"
                  placeholderTextColor={theme.textSecondary}
                />
                {errors.fullName && (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {errors.fullName}
                  </Text>
                )}
              </View>

              {/* Telefon */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.text }]}>Telefon Numarası</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.input,
                      color: theme.text,
                      borderColor: errors.phone ? theme.error : theme.border,
                    },
                  ]}
                  value={formData.phone}
                  onChangeText={(text) => updateField('phone', text)}
                  placeholder="Telefon numaranızı giriniz"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="phone-pad"
                />
                {errors.phone && (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {errors.phone}
                  </Text>
                )}
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              onPress={handleSave}
              disabled={!hasChanges || loading}
              style={[
                styles.saveButton,
                {
                  backgroundColor: hasChanges ? theme.primary : theme.border,
                  opacity: hasChanges ? 1 : 0.5,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Güncelle</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  content: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    padding: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  formContainer: {
    padding: 20,
  },
  fieldContainer: {
    marginBottom: 24,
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
  errorText: {
    fontSize: 12,
    marginTop: 5,
  },
  saveButton: {
    margin: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AccountSettingsScreen;




