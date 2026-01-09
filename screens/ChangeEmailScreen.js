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
import { getCurrentUser } from '../services/authService';
import VerificationCodeScreen from './VerificationCodeScreen';
import { sendVerificationCode } from '../services/forgotPasswordService';

const ChangeEmailScreen = ({ visible, onClose, darkMode = false, onEmailUpdated }) => {
  const [newEmail, setNewEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);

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

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const handleContinue = async () => {
    // Validasyon
    if (!newEmail.trim()) {
      setErrors({ email: 'E-posta adresi zorunludur' });
      return;
    }

    if (!validateEmail(newEmail)) {
      setErrors({ email: 'Geçerli bir e-posta adresi giriniz' });
      return;
    }

    // Mevcut e-posta ile aynı mı kontrol et
    try {
      const currentUser = await getCurrentUser();
      if (currentUser && currentUser.email.toLowerCase() === newEmail.toLowerCase().trim()) {
        setErrors({ email: 'Yeni e-posta mevcut e-posta ile aynı olamaz' });
        return;
      }
    } catch (error) {
      console.error('Kullanıcı kontrol hatası:', error);
    }

    setErrors({});
    setSendingCode(true);

    try {
      // Doğrulama kodu gönder
      await sendVerificationCode(newEmail.trim());
      setShowVerification(true);
    } catch (error) {
      console.error('Kod gönderme hatası:', error);
      Alert.alert('Hata', 'Doğrulama kodu gönderilirken bir hata oluştu');
    } finally {
      setSendingCode(false);
    }
  };

  const handleCodeVerified = async () => {
    setLoading(true);
    try {
      // E-posta güncelleme işlemi
      const { updateUserProfile } = await import('../services/authService');
      await updateUserProfile({ email: newEmail.trim() });

      Alert.alert('Başarılı', 'E-posta adresiniz başarıyla güncellendi', [
        {
          text: 'Tamam',
          onPress: () => {
            setNewEmail('');
            setErrors({});
            setShowVerification(false);
            if (onEmailUpdated) {
              onEmailUpdated(newEmail.trim());
            }
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error('E-posta güncelleme hatası:', error);
      Alert.alert('Hata', error.message || 'E-posta güncellenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        visible={visible && !showVerification}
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
                <Text style={[styles.title, { color: theme.text }]}>E-posta Değiştir</Text>
                <View style={{ width: 24 }} />
              </View>

              <View style={styles.formContainer}>
                <Text style={[styles.description, { color: theme.textSecondary }]}>
                  Yeni e-posta adresinizi girin. Değişiklik için doğrulama kodu gönderilecektir.
                </Text>

                {/* Yeni E-posta */}
                <View style={styles.fieldContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    Yeni E-posta <Text style={{ color: theme.error }}>*</Text>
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
                    value={newEmail}
                    onChangeText={(text) => {
                      setNewEmail(text);
                      if (errors.email) {
                        setErrors({ ...errors, email: null });
                      }
                    }}
                    placeholder="Yeni e-posta adresinizi giriniz"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {errors.email && (
                    <Text style={[styles.errorText, { color: theme.error }]}>
                      {errors.email}
                    </Text>
                  )}
                </View>
              </View>

              {/* Continue Button */}
              <Pressable
                onPress={handleContinue}
                disabled={sendingCode || loading}
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: theme.primary,
                    opacity: sendingCode || loading ? 0.5 : 1,
                  },
                ]}
              >
                {sendingCode || loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Devam Et</Text>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Verification Code Screen */}
      {showVerification && (
        <VerificationCodeScreen
          email={newEmail.trim()}
          onCodeVerified={handleCodeVerified}
          onBack={() => setShowVerification(false)}
          onResendCode={async () => {
            try {
              await sendVerificationCode(newEmail.trim());
            } catch (error) {
              console.error('Kod yeniden gönderme hatası:', error);
            }
          }}
          darkMode={darkMode}
        />
      )}
    </>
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

export default ChangeEmailScreen;




