import 'react-native-get-random-values'; // UUID için gerekli
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import * as SplashScreenNative from 'expo-splash-screen';
import MapScreen from './screens/MapScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import VerificationCodeScreen from './screens/VerificationCodeScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';
import SplashScreen from './components/SplashScreen';
import { checkAuth } from './services/authService';

// Native splash screen'in otomatik gizlenmesini engelle
SplashScreenNative.preventAutoHideAsync();

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showVerificationCode, setShowVerificationCode] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Uygulama yüklendiğinde native splash screen'i hemen gizle
    SplashScreenNative.hideAsync();
  }, []);

  useEffect(() => {
    // Splash screen gösterildikten sonra authentication kontrolü yap
    if (!showSplash) {
      checkAuthentication();
    }
  }, [showSplash]);

  const checkAuthentication = async () => {
    try {
      const auth = await checkAuth();
      if (auth.isAuthenticated) {
        setIsAuthenticated(true);
        setUser(auth.user);
      }
    } catch (error) {
      console.log('Auth kontrol hatası:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setShowRegister(false);
  };

  const handleLogout = async () => {
    const { logout } = await import('./services/authService');
    await logout();
    setIsAuthenticated(false);
    setUser(null);
    setShowRegister(false);
  };

  // Splash screen göster
  if (showSplash) {
    console.log('Showing SplashScreen');
    return <SplashScreen onFinish={() => {
      console.log('SplashScreen finished');
      setShowSplash(false);
    }} />;
  }

  // Authentication kontrolü yapılırken loading göster
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E40AF" />
      </View>
    );
  }

  if (!isAuthenticated) {
    if (showResetPassword) {
      return (
        <ResetPasswordScreen
          email={forgotPasswordEmail}
          onPasswordReset={() => {
            setShowResetPassword(false);
            setShowVerificationCode(false);
            setShowForgotPassword(false);
            setForgotPasswordEmail('');
          }}
          onBack={() => {
            setShowResetPassword(false);
            setShowVerificationCode(true);
          }}
          darkMode={false}
        />
      );
    }
    
    if (showVerificationCode) {
      return (
        <VerificationCodeScreen
          email={forgotPasswordEmail}
          onCodeVerified={(email) => {
            setShowVerificationCode(false);
            setShowResetPassword(true);
          }}
          onBack={() => {
            setShowVerificationCode(false);
            setShowForgotPassword(true);
          }}
          onResendCode={async () => {
            const { sendVerificationCode } = await import('./services/forgotPasswordService');
            try {
              const result = await sendVerificationCode(forgotPasswordEmail);
              if (result.success) {
                Alert.alert('Başarılı', 'Yeni doğrulama kodu gönderildi');
              }
            } catch (error) {
              Alert.alert('Hata', error.message || 'Kod gönderilirken bir hata oluştu');
            }
          }}
          darkMode={false}
        />
      );
    }
    
    if (showForgotPassword) {
      return (
        <ForgotPasswordScreen
          onCodeSent={(email) => {
            setForgotPasswordEmail(email);
            setShowForgotPassword(false);
            setShowVerificationCode(true);
          }}
          onBack={() => {
            setShowForgotPassword(false);
          }}
          darkMode={false}
        />
      );
    }
    
    if (showRegister) {
      return (
        <RegisterScreen
          onRegisterSuccess={handleLoginSuccess}
          onSwitchToLogin={() => setShowRegister(false)}
        />
      );
    }
    
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setShowRegister(true)}
        onForgotPassword={() => setShowForgotPassword(true)}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapScreen onLogout={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
});
