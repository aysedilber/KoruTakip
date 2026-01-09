import AsyncStorage from '@react-native-async-storage/async-storage';

const FARMS_KEY = '@farms';
const ACTIVE_FARM_KEY = '@activeFarm';

// Tüm çiftlikleri getir
export const getFarms = async () => {
  try {
    const farmsJson = await AsyncStorage.getItem(FARMS_KEY);
    return farmsJson ? JSON.parse(farmsJson) : [];
  } catch (error) {
    console.error('Çiftlikler yüklenirken hata:', error);
    return [];
  }
};

// Çiftlik ekle
export const addFarm = async (farmData) => {
  try {
    const farms = await getFarms();
    const newFarm = {
      id: Date.now().toString(),
      name: farmData.name,
      latitude: farmData.latitude,
      longitude: farmData.longitude,
      address: farmData.address || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    farms.push(newFarm);
    await AsyncStorage.setItem(FARMS_KEY, JSON.stringify(farms));
    
    // İlk çiftlikse aktif olarak ayarla
    if (farms.length === 1) {
      await setActiveFarm(newFarm.id);
    }
    
    return { success: true, farm: newFarm };
  } catch (error) {
    console.error('Çiftlik eklenirken hata:', error);
    throw error;
  }
};

// Çiftlik güncelle
export const updateFarm = async (farmId, farmData) => {
  try {
    const farms = await getFarms();
    const farmIndex = farms.findIndex(f => f.id === farmId);
    
    if (farmIndex === -1) {
      throw new Error('Çiftlik bulunamadı');
    }
    
    farms[farmIndex] = {
      ...farms[farmIndex],
      ...farmData,
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(FARMS_KEY, JSON.stringify(farms));
    return { success: true, farm: farms[farmIndex] };
  } catch (error) {
    console.error('Çiftlik güncellenirken hata:', error);
    throw error;
  }
};

// Çiftlik sil
export const deleteFarm = async (farmId) => {
  try {
    const farms = await getFarms();
    const filteredFarms = farms.filter(f => f.id !== farmId);
    
    await AsyncStorage.setItem(FARMS_KEY, JSON.stringify(filteredFarms));
    
    // Silinen çiftlik aktifse, başka bir çiftliği aktif yap
    const activeFarmId = await getActiveFarmId();
    if (activeFarmId === farmId && filteredFarms.length > 0) {
      await setActiveFarm(filteredFarms[0].id);
    } else if (filteredFarms.length === 0) {
      await AsyncStorage.removeItem(ACTIVE_FARM_KEY);
    }
    
    return { success: true };
  } catch (error) {
    console.error('Çiftlik silinirken hata:', error);
    throw error;
  }
};

// Aktif çiftlik ID'sini getir
export const getActiveFarmId = async () => {
  try {
    return await AsyncStorage.getItem(ACTIVE_FARM_KEY);
  } catch (error) {
    console.error('Aktif çiftlik yüklenirken hata:', error);
    return null;
  }
};

// Aktif çiftliği ayarla
export const setActiveFarm = async (farmId) => {
  try {
    await AsyncStorage.setItem(ACTIVE_FARM_KEY, farmId);
    return { success: true };
  } catch (error) {
    console.error('Aktif çiftlik ayarlanırken hata:', error);
    throw error;
  }
};

// Aktif çiftliği getir
export const getActiveFarm = async () => {
  try {
    const activeFarmId = await getActiveFarmId();
    if (!activeFarmId) {
      return null;
    }
    
    const farms = await getFarms();
    return farms.find(f => f.id === activeFarmId) || null;
  } catch (error) {
    console.error('Aktif çiftlik yüklenirken hata:', error);
    return null;
  }
};



