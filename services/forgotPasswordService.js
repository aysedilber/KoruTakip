import AsyncStorage from '@react-native-async-storage/async-storage';
import { hashPassword } from './authService';

const VERIFICATION_CODES_KEY = '@verificationCodes';
const CODE_EXPIRY_TIME = 5 * 60 * 1000; // 5 dakika (milisaniye)

// 6 haneli rastgele kod oluştur
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Backend API URL'i
// iOS Simulator için: http://localhost:3000/api
// Gerçek cihaz (Expo Go) için: http://172.20.10.5:3000/api (bilgisayarınızın IP adresi)
// Production: Backend sunucunuzun URL'ini buraya yazın
import { Platform } from 'react-native';

// Platform ve ortama göre API URL'i belirle
// iOS Simulator: 127.0.0.1 kullan (localhost bazen çalışmıyor)
// Gerçek cihaz/Expo Go: IP adresi kullan
// Web: localhost kullan
const getAPIBaseURL = () => {
  if (Platform.OS === 'web') {
    return 'http://localhost:3000/api';
  }
  // iOS Simulator için 127.0.0.1 kullan
  if (Platform.OS === 'ios' && __DEV__) {
    return 'http://127.0.0.1:3000/api';
  }
  // Gerçek cihazlar için IP adresi
  return 'http://172.20.10.2:3000/api';
};

const API_BASE_URL = getAPIBaseURL();
// const API_BASE_URL = 'https://your-production-api.com/api'; // Production için

// E-posta gönderme API çağrısı
const sendEmailAPI = async (email, code) => {
  try {
    console.log(`[DEBUG] API çağrısı başlatılıyor: ${API_BASE_URL}/auth/send-verification-code`);
    
    // Timeout için AbortController kullan
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 saniye timeout

    // Gerçek API çağrısı
    const response = await fetch(`${API_BASE_URL}/auth/send-verification-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.toLowerCase(),
        code: code,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    console.log(`[DEBUG] API yanıtı alındı: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'E-posta gönderilemedi');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Network hatası kontrolü
    if (error.name === 'TypeError' && error.message.includes('Network request failed')) {
      console.error('API çağrısı hatası: Backend sunucusuna bağlanılamıyor');
      console.error(`Backend URL: ${API_BASE_URL}`);
      console.error('Lütfen backend sunucusunun çalıştığından emin olun: cd backend && npm run dev');
    } else if (error.name === 'AbortError' || error.message === 'Aborted') {
      console.error('API çağrısı hatası: İstek zaman aşımına uğradı (10 saniye)');
    } else {
      console.error('API çağrısı hatası:', error);
    }
    throw error;
  }
};

// E-posta kontrolü ve kod gönderme
export const sendVerificationCode = async (email) => {
  try {
    // Kullanıcıları kontrol et
    const usersJson = await AsyncStorage.getItem('@users');
    const users = usersJson ? JSON.parse(usersJson) : [];
    
    const userExists = users.some(user => user.email.toLowerCase() === email.toLowerCase());
    
    // Güvenlik için: E-posta kayıtlı olsa da olmasa da aynı mesajı göster
    const code = generateVerificationCode();
    const expiryTime = Date.now() + CODE_EXPIRY_TIME;
    
    // Kodu kaydet
    const codesJson = await AsyncStorage.getItem(VERIFICATION_CODES_KEY);
    const codes = codesJson ? JSON.parse(codesJson) : {};
    
    codes[email.toLowerCase()] = {
      code,
      expiryTime,
      email: email.toLowerCase(),
      attempts: 0,
      maxAttempts: 5,
    };
    
    await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
    
    // Gerçek e-posta gönderme
    try {
      // Backend API'ye istek gönder
      await sendEmailAPI(email, code);
      
      // API başarılı olduysa
      return {
        success: true,
        message: 'Eğer e-posta sistemde kayıtlıysa kod gönderildi',
        userExists,
      };
    } catch (apiError) {
      // API hatası durumunda, geliştirme için console'a yazdır
      console.log(`[GELİŞTİRME] Doğrulama kodu (${email}): ${code}`);
      console.log('[GELİŞTİRME] API hatası - Backend entegrasyonu gerekli');
      
      // Kullanıcıya hata gösterme, sadece başarı mesajı göster
      // (Güvenlik için: E-posta kayıtlı olsa da olmasa da aynı mesaj)
      return {
        success: true,
        message: 'Eğer e-posta sistemde kayıtlıysa kod gönderildi',
        userExists,
      };
    }
  } catch (error) {
    console.error('Kod gönderme hatası:', error);
    throw new Error('Kod gönderilirken bir hata oluştu');
  }
};

// Doğrulama kodunu kontrol et
export const verifyCode = async (email, code) => {
  try {
    const codesJson = await AsyncStorage.getItem(VERIFICATION_CODES_KEY);
    const codes = codesJson ? JSON.parse(codesJson) : {};
    
    const emailKey = email.toLowerCase();
    const codeData = codes[emailKey];
    
    if (!codeData) {
      throw new Error('Doğrulama kodu bulunamadı. Lütfen yeni kod isteyin.');
    }
    
    // Süre kontrolü
    if (Date.now() > codeData.expiryTime) {
      delete codes[emailKey];
      await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
      throw new Error('Doğrulama kodu süresi dolmuş. Lütfen yeni kod isteyin.');
    }
    
    // Deneme sayısı kontrolü
    if (codeData.attempts >= codeData.maxAttempts) {
      delete codes[emailKey];
      await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
      throw new Error('Çok fazla hatalı deneme. Lütfen yeni kod isteyin.');
    }
    
    // Kod kontrolü
    if (codeData.code !== code) {
      codeData.attempts += 1;
      codes[emailKey] = codeData;
      await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
      
      const remainingAttempts = codeData.maxAttempts - codeData.attempts;
      throw new Error(`Yanlış kod. Kalan deneme hakkı: ${remainingAttempts}`);
    }
    
    // Kod doğru, kullanıcıyı işaretle
    codeData.verified = true;
    codes[emailKey] = codeData;
    await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
    
    return { success: true };
  } catch (error) {
    console.error('Kod doğrulama hatası:', error);
    throw error;
  }
};

// Şifre sıfırlama
export const resetPassword = async (email, newPassword) => {
  try {
    // Kod doğrulaması kontrolü
    const codesJson = await AsyncStorage.getItem(VERIFICATION_CODES_KEY);
    const codes = codesJson ? JSON.parse(codesJson) : {};
    
    const emailKey = email.toLowerCase();
    const codeData = codes[emailKey];
    
    if (!codeData || !codeData.verified) {
      throw new Error('Önce doğrulama kodunu doğrulamanız gerekiyor');
    }
    
    // Süre kontrolü
    if (Date.now() > codeData.expiryTime) {
      delete codes[emailKey];
      await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
      throw new Error('Doğrulama kodu süresi dolmuş. Lütfen işlemi tekrarlayın.');
    }
    
    // Kullanıcıları güncelle
    const usersJson = await AsyncStorage.getItem('@users');
    const users = usersJson ? JSON.parse(usersJson) : [];
    
    const userIndex = users.findIndex(user => user.email.toLowerCase() === emailKey);
    
    if (userIndex === -1) {
      throw new Error('Kullanıcı bulunamadı');
    }
    
    // Yeni şifreyi hashle
    const hashedPassword = await hashPassword(newPassword);
    
    // Şifreyi güncelle
    users[userIndex].password = hashedPassword;
    await AsyncStorage.setItem('@users', JSON.stringify(users));
    
    // Kodu sil
    delete codes[emailKey];
    await AsyncStorage.setItem(VERIFICATION_CODES_KEY, JSON.stringify(codes));
    
    return { success: true };
  } catch (error) {
    console.error('Şifre sıfırlama hatası:', error);
    throw error;
  }
};

// Kalan süreyi hesapla
export const getRemainingTime = async (email) => {
  try {
    const codesJson = await AsyncStorage.getItem(VERIFICATION_CODES_KEY);
    const codes = codesJson ? JSON.parse(codesJson) : {};
    
    const emailKey = email.toLowerCase();
    const codeData = codes[emailKey];
    
    if (!codeData) {
      return 0;
    }
    
    const remaining = codeData.expiryTime - Date.now();
    return Math.max(0, Math.floor(remaining / 1000)); // saniye cinsinden
  } catch (error) {
    console.error('Süre hesaplama hatası:', error);
    return 0;
  }
};

