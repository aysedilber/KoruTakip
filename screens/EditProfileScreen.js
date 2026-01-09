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
  Image,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getCurrentUser, updateUserProfile } from '../services/authService';
import VerificationCodeScreen from './VerificationCodeScreen';

const EditProfileScreen = ({ visible, onClose, onUpdate, darkMode = false }) => {
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    profilePhoto: null,
  });
  const [errors, setErrors] = useState({});
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [phoneChanged, setPhoneChanged] = useState(false);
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
    success: '#10B981',
  };


  useEffect(() => {
    if (visible) {
      loadUserData();
    }
  }, [visible]);

  useEffect(() => {
    checkForChanges();
  }, [formData, initialData]);

  const loadUserData = async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        const userData = {
          fullName: user.fullName || '',
          phone: user.phone || '',
          profilePhoto: user.profilePhoto || null,
        };
        setInitialData(userData);
        setFormData(userData);
        setPhoneChanged(false);
        setHasChanges(false);
        setErrors({});
      }
    } catch (error) {
      console.error('Kullanıcı verisi yükleme hatası:', error);
      Alert.alert('Hata', 'Kullanıcı bilgileri yüklenirken bir hata oluştu');
    }
  };

  const checkForChanges = () => {
    if (!initialData) return;

    const changed = 
      formData.fullName !== initialData.fullName ||
      formData.phone !== initialData.phone ||
      formData.profilePhoto !== initialData.profilePhoto;

    setHasChanges(changed);
  };

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }

    // Telefon değiştiğinde işaretle (sadece gerçekten değiştiyse)
    if (field === 'phone') {
      const trimmedValue = value.trim();
      const trimmedInitial = initialData?.phone?.trim() || '';
      if (trimmedValue !== trimmedInitial) {
        setPhoneChanged(true);
      } else {
        setPhoneChanged(false);
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Ad & Soyad validasyonu
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Ad ve soyad zorunludur';
    } else if (!/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/.test(formData.fullName.trim())) {
      newErrors.fullName = 'Ad ve soyad sadece harf içerebilir';
    }

    // Telefon validasyonu
    if (formData.phone && !/^[0-9+\s()-]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'Geçerli bir telefon numarası giriniz';
    } else if (formData.phone && formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Telefon numarası en az 10 haneli olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImagePicker = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Galeri erişimi için izin gereklidir');
        return;
      }

      Alert.alert(
        'Profil Fotoğrafı',
        'Fotoğraf seçmek için bir seçenek seçin',
        [
          { text: 'İptal', style: 'cancel' },
          {
            text: 'Galeri',
            onPress: async () => {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });

              if (!result.canceled && result.assets[0]) {
                updateField('profilePhoto', result.assets[0].uri);
              }
            },
          },
          {
            text: 'Kamera',
            onPress: async () => {
              const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
              if (cameraStatus !== 'granted') {
                Alert.alert('İzin Gerekli', 'Kamera erişimi için izin gereklidir');
                return;
              }

              const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });

              if (!result.canceled && result.assets[0]) {
                updateField('profilePhoto', result.assets[0].uri);
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Fotoğraf seçme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf seçilirken bir hata oluştu');
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      updateField('birthDate', selectedDate);
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    // Telefon değiştiyse ve boş değilse doğrulama iste
    const phoneChangedValue = formData.phone.trim() !== (initialData?.phone?.trim() || '');
    if (phoneChangedValue && formData.phone.trim()) {
      setShowPhoneVerification(true);
      return;
    }

    // Doğrudan kaydet
    await saveProfile();
  };

  const saveProfile = async () => {
    setLoading(true);
    try {
      await updateUserProfile(formData);
      setInitialData(formData);
      setHasChanges(false);
      setPhoneChanged(false);

      if (onUpdate) {
        onUpdate(formData);
      }

      Alert.alert('Başarılı', 'Profil bilgileriniz güncellendi');
      onClose();
    } catch (error) {
      console.error('Profil güncelleme hatası:', error);
      Alert.alert('Hata', error.message || 'Profil güncellenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };


  const handlePhoneVerified = () => {
    setShowPhoneVerification(false);
    setPhoneChanged(false);
    saveProfile();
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
              <Text style={[styles.title, { color: theme.text }]}>Profili Düzenle</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.contentContainer}>
              {/* Profil Fotoğrafı */}
              <View style={styles.photoSection}>
                <Pressable onPress={handleImagePicker} style={styles.photoContainer}>
                  {formData.profilePhoto ? (
                    <Image source={{ uri: formData.profilePhoto }} style={styles.photo} />
                  ) : (
                    <View style={[styles.photoPlaceholder, { backgroundColor: theme.border }]}>
                      <MaterialCommunityIcons name="camera" size={40} color={theme.textSecondary} />
                    </View>
                  )}
                  <View style={[styles.photoEditBadge, { backgroundColor: theme.primary }]}>
                    <MaterialCommunityIcons name="pencil" size={16} color="#FFFFFF" />
                  </View>
                </Pressable>
                <Text style={[styles.photoHint, { color: theme.textSecondary }]}>
                  Fotoğrafı değiştirmek için dokunun
                </Text>
              </View>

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
                {phoneChanged && (
                  <Text style={[styles.warningText, { color: '#F59E0B' }]}>
                    Telefon değişikliği için SMS doğrulama gereklidir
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
                <Text style={styles.saveButtonText}>Kaydet</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Telefon Doğrulama */}
      {showPhoneVerification && (
        <VerificationCodeScreen
          email={formData.phone}
          onCodeVerified={handlePhoneVerified}
          onBack={() => setShowPhoneVerification(false)}
          onResendCode={() => {
            // SMS doğrulama kodu gönderme işlemi
            console.log('SMS doğrulama kodu gönderiliyor...');
          }}
          darkMode={darkMode}
        />
      )}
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
    flex: 1,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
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
  contentContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  photoHint: {
    fontSize: 12,
    marginTop: 5,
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
  warningText: {
    fontSize: 12,
    marginTop: 5,
    fontStyle: 'italic',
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

export default EditProfileScreen;

