import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_KEY = '@users';
const CURRENT_USER_KEY = '@currentUser';
const REMEMBER_ME_KEY = '@rememberMe';

// Şifreyi hashle
export const hashPassword = async (password) => {
  try {
    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password
    );
    return digest;
  } catch (error) {
    console.error('Şifre hashleme hatası:', error);
    throw error;
  }
};

// Kullanıcı kaydet
export const registerUser = async (userData) => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : [];

    // E-posta kontrolü
    const existingUser = users.find(user => user.email === userData.email);
    if (existingUser) {
      throw new Error('Bu e-posta adresi zaten kayıtlı');
    }

    // Şifreyi hashle
    const hashedPassword = await hashPassword(userData.password);

    const newUser = {
      id: Date.now().toString(),
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      password: hashedPassword,
      role: userData.role,
      kvkkAccepted: userData.kvkkAccepted,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

    return { success: true, user: { ...newUser, password: undefined } };
  } catch (error) {
    console.error('Kayıt hatası:', error);
    throw error;
  }
};

// Kullanıcı girişi
export const loginUser = async (email, password, rememberMe = false) => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : [];

    const user = users.find(u => u.email === email);
    if (!user) {
      throw new Error('E-posta veya şifre hatalı');
    }

    // Şifreyi hashle ve karşılaştır
    const hashedPassword = await hashPassword(password);
    if (user.password !== hashedPassword) {
      throw new Error('E-posta veya şifre hatalı');
    }

    // Kullanıcı bilgilerini kaydet (şifre olmadan)
    const userData = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData));
    
    if (rememberMe) {
      await AsyncStorage.setItem(REMEMBER_ME_KEY, 'true');
    }

    return { success: true, user: userData };
  } catch (error) {
    console.error('Giriş hatası:', error);
    throw error;
  }
};

// Oturum kontrolü
export const checkAuth = async () => {
  try {
    const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    const rememberMe = await AsyncStorage.getItem(REMEMBER_ME_KEY);
    
    if (userJson && rememberMe === 'true') {
      return { isAuthenticated: true, user: JSON.parse(userJson) };
    }
    
    return { isAuthenticated: false, user: null };
  } catch (error) {
    console.error('Auth kontrol hatası:', error);
    return { isAuthenticated: false, user: null };
  }
};

// Çıkış yap
export const logout = async () => {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
    await AsyncStorage.removeItem(REMEMBER_ME_KEY);
    return { success: true };
  } catch (error) {
    console.error('Çıkış hatası:', error);
    throw error;
  }
};

// Mevcut kullanıcıyı getir
export const getCurrentUser = async () => {
  try {
    const userJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Kullanıcı getirme hatası:', error);
    return null;
  }
};

// Kullanıcı profilini güncelle
export const updateUserProfile = async (updatedData) => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : [];
    const currentUserJson = await AsyncStorage.getItem(CURRENT_USER_KEY);
    
    if (!currentUserJson) {
      throw new Error('Kullanıcı oturumu bulunamadı');
    }

    const currentUser = JSON.parse(currentUserJson);
    const userIndex = users.findIndex(u => u.id === currentUser.id);

    if (userIndex === -1) {
      throw new Error('Kullanıcı bulunamadı');
    }

    // E-posta değiştiyse kontrol et
    if (updatedData.email && updatedData.email !== users[userIndex].email) {
      const emailExists = users.some(u => u.email === updatedData.email && u.id !== currentUser.id);
      if (emailExists) {
        throw new Error('Bu e-posta adresi zaten kullanılıyor');
      }
    }

    // Kullanıcı bilgilerini güncelle
    users[userIndex] = {
      ...users[userIndex],
      fullName: updatedData.fullName || users[userIndex].fullName,
      email: updatedData.email || users[userIndex].email,
      phone: updatedData.phone || users[userIndex].phone,
      birthDate: updatedData.birthDate || users[userIndex].birthDate,
      gender: updatedData.gender || users[userIndex].gender,
      address: updatedData.address || users[userIndex].address,
      profilePhoto: updatedData.profilePhoto || users[userIndex].profilePhoto,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

    // Güncel kullanıcı bilgilerini de güncelle
    const updatedUserData = {
      id: currentUser.id,
      fullName: users[userIndex].fullName,
      email: users[userIndex].email,
      phone: users[userIndex].phone,
      role: users[userIndex].role,
      birthDate: users[userIndex].birthDate,
      gender: users[userIndex].gender,
      address: users[userIndex].address,
      profilePhoto: users[userIndex].profilePhoto,
    };

    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUserData));

    return { success: true, user: updatedUserData };
  } catch (error) {
    console.error('Profil güncelleme hatası:', error);
    throw error;
  }
};



