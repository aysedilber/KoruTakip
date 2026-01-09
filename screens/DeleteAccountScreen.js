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
import { logout } from '../services/authService';

const USERS_KEY = '@users';
const CURRENT_USER_KEY = '@currentUser';
const REMEMBER_ME_KEY = '@rememberMe';

const DeleteAccountScreen = ({ visible, onClose, darkMode = false, onAccountDeleted }) => {
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Uyarı, 2: Şifre doğrulama

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    input: darkMode ? '#333333' : '#FFFFFF',
    primary: '#1E40AF',
    error: '#EF4444',
    danger: '#EF4444',
  };

  const CONFIRM_TEXT = 'SİL';

  const handleContinue = () => {
    if (step === 1) {
      setStep(2);
    } else {
      handleDeleteAccount();
    }
  };

  const handleDeleteAccount = async () => {
    // Validasyon
    if (!password.trim()) {
      setErrors({ password: 'Şifre zorunludur' });
      return;
    }

    if (confirmText.trim() !== CONFIRM_TEXT) {
      setErrors({ confirmText: `Lütfen "${CONFIRM_TEXT}" yazın` });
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

      // Şifreyi doğrula
      const hashedPassword = await hashPassword(password);
      if (user.password !== hashedPassword) {
        setErrors({ password: 'Şifre hatalı' });
        setLoading(false);
        return;
      }

      // Kullanıcıyı listeden sil
      const updatedUsers = users.filter(u => u.id !== currentUser.id);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

      // Oturumu kapat
      await logout();

      Alert.alert('Hesap Silindi', 'Hesabınız başarıyla silindi', [
        {
          text: 'Tamam',
          onPress: () => {
            setPassword('');
            setConfirmText('');
            setErrors({});
            setStep(1);
            if (onAccountDeleted) {
              onAccountDeleted();
            }
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error('Hesap silme hatası:', error);
      Alert.alert('Hata', error.message || 'Hesap silinirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setPassword('');
      setConfirmText('');
      setErrors({});
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleBack}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.content, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
              <Pressable onPress={handleBack} style={styles.closeButton}>
                <MaterialCommunityIcons name="close" size={24} color={theme.text} />
              </Pressable>
              <Text style={[styles.title, { color: theme.danger }]}>Hesabı Sil</Text>
              <View style={{ width: 24 }} />
            </View>

            {step === 1 ? (
              <View style={styles.warningContainer}>
                <View style={[styles.warningIcon, { backgroundColor: theme.danger + '20' }]}>
                  <MaterialCommunityIcons name="alert-circle" size={48} color={theme.danger} />
                </View>
                <Text style={[styles.warningTitle, { color: theme.text }]}>
                  Hesabınızı Silmek İstediğinizden Emin misiniz?
                </Text>
                <Text style={[styles.warningText, { color: theme.textSecondary }]}>
                  Bu işlem geri alınamaz. Hesabınız ve tüm verileriniz kalıcı olarak silinecektir.
                </Text>
                <View style={styles.warningList}>
                  <Text style={[styles.warningItem, { color: theme.textSecondary }]}>
                    • Tüm kişisel bilgileriniz silinecek
                  </Text>
                  <Text style={[styles.warningItem, { color: theme.textSecondary }]}>
                    • Tüm verileriniz kalıcı olarak kaybolacak
                  </Text>
                  <Text style={[styles.warningItem, { color: theme.textSecondary }]}>
                    • Bu işlem geri alınamaz
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.formContainer}>
                <Text style={[styles.description, { color: theme.textSecondary }]}>
                  Hesabınızı silmek için şifrenizi girin ve onaylayın.
                </Text>

                {/* Şifre */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Şifre <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        styles.passwordInput,
                        {
                          backgroundColor: theme.input,
                          color: theme.text,
                          borderColor: errors.password ? theme.error : theme.border,
                        },
                      ]}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        if (errors.password) {
                          setErrors({ ...errors, password: null });
                        }
                      }}
                      placeholder="Şifrenizi giriniz"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry={!showPassword}
                    />
                    <Pressable
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                    >
                      <MaterialCommunityIcons
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={theme.textSecondary}
                      />
                    </Pressable>
                  </View>
                  {errors.password && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.password}
                    </Text>
                  )}
                </View>

                {/* Onay Metni */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Onaylamak için <Text style={{ color: theme.danger }}>"{CONFIRM_TEXT}"</Text> yazın{' '}
                    <Text style={{ color: theme.error }}>*</Text>
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.input,
                        color: theme.text,
                        borderColor: errors.confirmText ? theme.error : theme.border,
                      },
                    ]}
                    value={confirmText}
                    onChangeText={(text) => {
                      setConfirmText(text);
                      if (errors.confirmText) {
                        setErrors({ ...errors, confirmText: null });
                      }
                    }}
                    placeholder={CONFIRM_TEXT}
                    placeholderTextColor={theme.textSecondary}
                    autoCapitalize="characters"
                  />
                  {errors.confirmText && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.confirmText}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* Action Button */}
            <Pressable
              onPress={handleContinue}
              disabled={loading}
              style={[
                styles.deleteButton,
                {
                  backgroundColor: theme.danger,
                  opacity: loading ? 0.5 : 1,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.deleteButtonText}>
                  {step === 1 ? 'Devam Et' : 'Hesabı Kalıcı Olarak Sil'}
                </Text>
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
  warningContainer: {
    padding: 20,
    alignItems: 'center',
  },
  warningIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  warningTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  warningText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  warningList: {
    width: '100%',
    paddingLeft: 20,
  },
  warningItem: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  formContainer: {
    padding: 20,
  },
  description: {
    fontSize: 14,
    marginBottom: 24,
    lineHeight: 20,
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
  deleteButton: {
    margin: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DeleteAccountScreen;




