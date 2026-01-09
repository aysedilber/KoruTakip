import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const ALARMS_KEY = '@user_alarms';

// Tüm alarmları getir
export const getAlarms = async () => {
  try {
    const alarmsJson = await AsyncStorage.getItem(ALARMS_KEY);
    return alarmsJson ? JSON.parse(alarmsJson) : [];
  } catch (error) {
    console.error('Alarmlar yüklenirken hata:', error);
    return [];
  }
};

// Alarm ekle
export const addAlarm = async (alarmData) => {
  try {
    const alarms = await getAlarms();
    const newAlarm = {
      id: uuidv4(),
      threatType: alarmData.threatType, // 'bear', 'wolf', 'other'
      farmId: alarmData.farmId,
      farmName: alarmData.farmName,
      time: alarmData.time, // HH:mm formatında
      latitude: alarmData.latitude,
      longitude: alarmData.longitude,
      createdAt: new Date().toISOString(),
      createdBy: alarmData.createdBy || 'current_user', // Kullanıcı ID'si
      status: 'active',
    };
    
    alarms.push(newAlarm);
    await AsyncStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
    
    return { success: true, alarm: newAlarm };
  } catch (error) {
    console.error('Alarm eklenirken hata:', error);
    throw new Error('Alarm eklenirken bir hata oluştu.');
  }
};

// Yakındaki alarmları getir (belirli mesafe içindeki)
export const getNearbyAlarms = async (latitude, longitude, maxDistance = 5000) => {
  try {
    const alarms = await getAlarms();
    
    // Mesafe hesaplama fonksiyonu (Haversine formülü)
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371000; // Dünya yarıçapı (metre)
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c; // Metre cinsinden mesafe
    };
    
    // Yakındaki alarmları filtrele
    const nearbyAlarms = alarms
      .map(alarm => {
        const distance = calculateDistance(
          latitude,
          longitude,
          alarm.latitude,
          alarm.longitude
        );
        return {
          ...alarm,
          distance: Math.round(distance), // Metre cinsinden
        };
      })
      .filter(alarm => alarm.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance); // En yakından en uzağa sırala
    
    return nearbyAlarms;
  } catch (error) {
    console.error('Yakındaki alarmlar yüklenirken hata:', error);
    return [];
  }
};

// Alarm sil
export const deleteAlarm = async (alarmId) => {
  try {
    const alarms = await getAlarms();
    const filteredAlarms = alarms.filter(a => a.id !== alarmId);
    await AsyncStorage.setItem(ALARMS_KEY, JSON.stringify(filteredAlarms));
    return { success: true };
  } catch (error) {
    console.error('Alarm silinirken hata:', error);
    throw error;
  }
};

// Alarm güncelle
export const updateAlarm = async (alarmId, alarmData) => {
  try {
    const alarms = await getAlarms();
    const alarmIndex = alarms.findIndex(a => a.id === alarmId);
    
    if (alarmIndex === -1) {
      throw new Error('Alarm bulunamadı');
    }
    
    alarms[alarmIndex] = {
      ...alarms[alarmIndex],
      ...alarmData,
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
    return { success: true, alarm: alarms[alarmIndex] };
  } catch (error) {
    console.error('Alarm güncellenirken hata:', error);
    throw error;
  }
};



