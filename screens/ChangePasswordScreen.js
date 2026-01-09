import React, { useState } from 'react';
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
import { getCurrentUser, hashPassword } from '../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@users';
const CURRENT_USER_KEY = '@currentUser';

const ChangePasswordScreen = ({ visible, onClose, darkMode = false }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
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
    success: '#10B981',
  };

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validatePassword = (password) => {
    // En az 8 karakter, büyük/küçük harf, rakam ve sembol
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

    return {
      valid: minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar,
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumber,
      hasSpecialChar,
    };
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = 'Mevcut şifre zorunludur';
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = 'Yeni şifre zorunludur';
    } else {
      const passwordValidation = validatePassword(formData.newPassword);
      if (!passwordValidation.valid) {
        let errorMsg = 'Şifre en az 8 karakter olmalı ve şunları içermelidir: ';
        const missing = [];
        if (!passwordValidation.minLength) missing.push('8 karakter');
        if (!passwordValidation.hasUpperCase) missing.push('büyük harf');
        if (!passwordValidation.hasLowerCase) missing.push('küçük harf');
        if (!passwordValidation.hasNumber) missing.push('rakam');
        if (!passwordValidation.hasSpecialChar) missing.push('sembol');
        newErrors.newPassword = errorMsg + missing.join(', ');
      }
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Şifre tekrarı zorunludur';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Şifreler eşleşmiyor';
    }

    if (formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = 'Yeni şifre mevcut şifre ile aynı olamaz';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Mevcut kullanıcıyı al
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        throw new Error('Kullanıcı oturumu bulunamadı');
      }

      // Kullanıcıları al
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : [];
      const user = users.find(u => u.id === currentUser.id);

      if (!user) {
        throw new Error('Kullanıcı bulunamadı');
      }

      // Mevcut şifreyi doğrula
      const hashedCurrentPassword = await hashPassword(formData.currentPassword);
      if (user.password !== hashedCurrentPassword) {
        setErrors({ currentPassword: 'Mevcut şifre hatalı' });
        setLoading(false);
        return;
      }

      // Yeni şifreyi hashle ve güncelle
      const hashedNewPassword = await hashPassword(formData.newPassword);
      user.password = hashedNewPassword;
      user.updatedAt = new Date().toISOString();

      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      Alert.alert('Başarılı', 'Şifreniz başarıyla değiştirildi', [
        {
          text: 'Tamam',
          onPress: () => {
            setFormData({
              currentPassword: '',
              newPassword: '',
              confirmPassword: '',
            });
            setErrors({});
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error('Şifre değiştirme hatası:', error);
      Alert.alert('Hata', error.message || 'Şifre değiştirilirken bir hata oluştu');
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
              <Text style={[styles.title, { color: theme.text }]}>Şifre Değiştir</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.formContainer}>
              {/* Mevcut Şifre */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Mevcut Şifre <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.currentPassword ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.currentPassword}
                    onChangeText={(text) => updateField('currentPassword', text)}
                    placeholder="Mevcut şifrenizi giriniz"
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry={!showPasswords.current}
                  />
                  <Pressable
                    onPress={() =>
                      setShowPasswords({ ...showPasswords, current: !showPasswords.current })
                    }
                    style={styles.eyeButton}
                  >
                    <MaterialCommunityIcons
                      name={showPasswords.current ? 'eye-off' : 'eye'}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
                {errors.currentPassword && (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {errors.currentPassword}
                  </Text>
                )}
              </View>

              {/* Yeni Şifre */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Yeni Şifre <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.newPassword ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.newPassword}
                    onChangeText={(text) => updateField('newPassword', text)}
                    placeholder="Yeni şifrenizi giriniz"
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry={!showPasswords.new}
                  />
                  <Pressable
                    onPress={() =>
                      setShowPasswords({ ...showPasswords, new: !showPasswords.new })
                    }
                    style={styles.eyeButton}
                  >
                    <MaterialCommunityIcons
                      name={showPasswords.new ? 'eye-off' : 'eye'}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
                {errors.newPassword && (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {errors.newPassword}
                  </Text>
                )}
                <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                  En az 8 karakter, büyük/küçük harf, rakam ve sembol içermelidir
                </Text>
              </View>

              {/* Şifre Tekrar */}
              <View style={styles.fieldContainer}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Yeni Şifre Tekrar <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.confirmPassword ? theme.error : theme.border,
                      },
                    ]}
                    value={formData.confirmPassword}
                    onChangeText={(text) => updateField('confirmPassword', text)}
                    placeholder="Yeni şifrenizi tekrar giriniz"
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry={!showPasswords.confirm}
                  />
                  <Pressable
                    onPress={() =>
                      setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })
                    }
                    style={styles.eyeButton}
                  >
                    <MaterialCommunityIcons
                      name={showPasswords.confirm ? 'eye-off' : 'eye'}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
                {errors.confirmPassword && (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {errors.confirmPassword}
                  </Text>
                )}
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              onPress={handleChangePassword}
              disabled={loading}
              style={[
                styles.saveButton,
                {
                  backgroundColor: theme.primary,
                  opacity: loading ? 0.5 : 1,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Şifreyi Değiştir</Text>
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
  passwordContainer: {
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
    padding: 5,
  },
  errorText: {
    fontSize: 12,
    marginTop: 5,
  },
  hintText: {
    fontSize: 11,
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

export default ChangePasswordScreen;




