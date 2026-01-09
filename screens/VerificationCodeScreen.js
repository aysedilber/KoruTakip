import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { verifyCode, getRemainingTime } from '../services/forgotPasswordService';

const VerificationCodeScreen = ({ email, onCodeVerified, onBack, onResendCode, darkMode = false }) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [remainingTime, setRemainingTime] = useState(300); // 5 dakika (saniye)
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    input: darkMode ? '#333333' : '#FFFFFF',
  };

  useEffect(() => {
    // Timer başlat
    const timer = setInterval(async () => {
      const time = await getRemainingTime(email);
      setRemainingTime(time);
      
      if (time === 0) {
        setCanResend(true);
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [email]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCodeChange = (text, index) => {
    // Sadece rakam kabul et
    const numericText = text.replace(/[^0-9]/g, '');
    
    if (numericText.length > 1) {
      // Birden fazla karakter girildiyse, sadece ilk karakteri al
      const newCode = [...code];
      newCode[index] = numericText[0];
      setCode(newCode);
      
      // Sonraki input'a geç
      if (index < 5 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1].focus();
      }
    } else {
      const newCode = [...code];
      newCode[index] = numericText;
      setCode(newCode);
      
      // Otomatik ilerleme
      if (numericText && index < 5 && inputRefs.current[index + 1]) {
        inputRefs.current[index + 1].focus();
      }
    }
    
    // Hata temizle
    if (errors.code) {
      setErrors({ ...errors, code: null });
    }
  };

  const handleKeyPress = (e, index) => {
    // Geri tuşuna basıldığında önceki input'a geç
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (text) => {
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 6);
    const newCode = numericText.split('').concat(Array(6 - numericText.length).fill(''));
    setCode(newCode);
    
    // Son input'a focus
    if (numericText.length === 6) {
      inputRefs.current[5].focus();
    } else if (numericText.length > 0) {
      inputRefs.current[numericText.length].focus();
    }
  };

  const handleVerify = async () => {
    const codeString = code.join('');
    
    if (codeString.length !== 6) {
      setErrors({ code: 'Lütfen 6 haneli kodu giriniz' });
      return;
    }

    setLoading(true);
    try {
      const result = await verifyCode(email, codeString);
      if (result.success) {
        onCodeVerified(email);
      }
    } catch (error) {
      setErrors({ code: error.message });
      // Hatalı kod girildiğinde inputları temizle
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setCanResend(false);
    setRemainingTime(300);
    setCode(['', '', '', '', '', '']);
    setErrors({});
    onResendCode();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={onBack} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={theme.text} />
        </Pressable>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Doğrulama Kodu</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {email} adresine gönderilen 6 haneli kodu giriniz
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.codeContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputRefs.current[index] = ref)}
                style={[
                  styles.codeInput,
                  {
                    backgroundColor: theme.input,
                    borderColor: errors.code ? '#EF4444' : theme.border,
                    color: theme.text,
                  },
                ]}
                value={digit}
                onChangeText={(text) => handleCodeChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                onPaste={(e) => {
                  e.preventDefault();
                  const pastedText = e.clipboardData?.getData('text') || '';
                  handlePaste(pastedText);
                }}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>
          {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}

          <View style={styles.timerContainer}>
            <MaterialCommunityIcons name="clock-outline" size={20} color={theme.textSecondary} />
            <Text style={[styles.timerText, { color: theme.textSecondary }]}>
              Kalan süre: {formatTime(remainingTime)}
            </Text>
          </View>

          {canResend && (
            <Pressable onPress={handleResend} style={styles.resendButton}>
              <Text style={[styles.resendButtonText, { color: '#2D5016' }]}>
                Yeni Kod Gönder
              </Text>
            </Pressable>
          )}

          <Pressable
            style={[
              styles.verifyButton,
              { backgroundColor: '#2D5016' },
              loading && styles.verifyButtonDisabled,
            ]}
            onPress={handleVerify}
            disabled={loading}
          >
            <Text style={styles.verifyButtonText}>
              {loading ? 'Doğrulanıyor...' : 'Doğrula'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    marginBottom: 20,
    padding: 5,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    gap: 10,
  },
  codeInput: {
    flex: 1,
    height: 60,
    borderWidth: 2,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
    marginLeft: 5,
    textAlign: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 8,
  },
  timerText: {
    fontSize: 14,
  },
  resendButton: {
    alignItems: 'center',
    padding: 10,
    marginBottom: 20,
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  verifyButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default VerificationCodeScreen;

