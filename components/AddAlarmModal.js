import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addAlarm } from '../services/alarmService';
import { getFarms } from '../services/farmService';

const AddAlarmModal = ({ visible, onClose, onAlarmAdded, darkMode = false }) => {
  const [threatType, setThreatType] = useState(null); // 'bear', 'wolf', 'other'
  const [selectedFarmId, setSelectedFarmId] = useState(null);
  const [farms, setFarms] = useState([]);
  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingFarms, setLoadingFarms] = useState(false);

  useEffect(() => {
    if (visible) {
      loadFarms();
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      // Modal kapandığında formu temizle
      setThreatType(null);
      setSelectedFarmId(null);
      setTime(new Date());
      setShowTimePicker(false);
    }
  }, [visible]);

  const loadFarms = async () => {
    setLoadingFarms(true);
    try {
      const farmsList = await getFarms();
      setFarms(farmsList);
      
      // Eğer çiftlik varsa ve seçili değilse, ilkini seç
      if (farmsList.length > 0 && !selectedFarmId) {
        setSelectedFarmId(farmsList[0].id);
      }
    } catch (error) {
      console.error('Çiftlikler yüklenirken hata:', error);
      Alert.alert('Hata', 'Çiftlikler yüklenirken bir hata oluştu');
    } finally {
      setLoadingFarms(false);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const handleSave = async () => {
    // Validasyon
    if (!threatType) {
      Alert.alert('Uyarı', 'Lütfen tehdit türünü seçin');
      return;
    }

    if (!selectedFarmId) {
      Alert.alert('Uyarı', 'Lütfen bir ahır seçin');
      return;
    }

    const selectedFarm = farms.find(f => f.id === selectedFarmId);
    if (!selectedFarm) {
      Alert.alert('Hata', 'Seçilen ahır bulunamadı');
      return;
    }

    if (!selectedFarm.latitude || !selectedFarm.longitude) {
      Alert.alert('Hata', 'Seçilen ahırın konum bilgisi eksik');
      return;
    }

    setLoading(true);
    try {
      const result = await addAlarm({
        threatType,
        farmId: selectedFarmId,
        farmName: selectedFarm.name,
        time: formatTime(time),
        latitude: selectedFarm.latitude,
        longitude: selectedFarm.longitude,
      });

      if (result.success) {
        Alert.alert('Başarılı', 'Alarm başarıyla eklendi');
        if (onAlarmAdded) {
          onAlarmAdded(result.alarm);
        }
        onClose();
      }
    } catch (error) {
      console.error('Alarm eklenirken hata:', error);
      Alert.alert('Hata', error.message || 'Alarm eklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const iconColor = darkMode ? '#fff' : '#000';
  const backgroundColor = darkMode ? '#1a1a1a' : '#fff';
  const textColor = darkMode ? '#fff' : '#333';
  const inputBg = darkMode ? '#2a2a2a' : '#f5f5f5';
  const borderColor = darkMode ? '#444' : '#ddd';
  const buttonBg = darkMode ? '#2D5016' : '#2D5016';

  const threatTypes = [
    { id: 'bear', label: 'Ayı', icon: 'bear' },
    { id: 'wolf', label: 'Kurt', icon: 'dog' },
    { id: 'other', label: 'Diğer', icon: 'alert-circle' },
  ];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <Pressable style={styles.overlay} onPress={onClose} />
        <View style={[styles.modalContent, { backgroundColor }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: textColor }]}>Alarm Ekle</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={iconColor} />
            </Pressable>
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            {/* Tehdit Türü Seçimi */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Tehdit Türü *</Text>
              <View style={styles.threatTypeContainer}>
                {threatTypes.map((type) => (
                  <Pressable
                    key={type.id}
                    style={[
                      styles.threatTypeButton,
                      {
                        backgroundColor: threatType === type.id 
                          ? buttonBg 
                          : inputBg,
                        borderColor: threatType === type.id 
                          ? buttonBg 
                          : borderColor,
                      },
                    ]}
                    onPress={() => setThreatType(type.id)}
                  >
                    <MaterialCommunityIcons 
                      name={type.icon} 
                      size={24} 
                      color={threatType === type.id ? '#fff' : iconColor} 
                    />
                    <Text
                      style={[
                        styles.threatTypeText,
                        { color: threatType === type.id ? '#fff' : textColor },
                      ]}
                    >
                      {type.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Ahır Seçimi */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Ahır Seçimi *</Text>
              {loadingFarms ? (
                <ActivityIndicator size="small" color={iconColor} style={styles.loading} />
              ) : farms.length === 0 ? (
                <View style={[styles.emptyState, { backgroundColor: inputBg, borderColor }]}>
                  <MaterialCommunityIcons name="map-marker-off" size={32} color={iconColor} />
                  <Text style={[styles.emptyStateText, { color: darkMode ? '#888' : '#666' }]}>
                    Henüz ahır eklenmemiş
                  </Text>
                  <Text style={[styles.emptyStateSubtext, { color: darkMode ? '#666' : '#999' }]}>
                    Önce ahır eklemelisiniz
                  </Text>
                </View>
              ) : (
                <View style={styles.farmList}>
                  {farms.map((farm) => (
                    <Pressable
                      key={farm.id}
                      style={[
                        styles.farmItem,
                        {
                          backgroundColor: selectedFarmId === farm.id 
                            ? buttonBg 
                            : inputBg,
                          borderColor: selectedFarmId === farm.id 
                            ? buttonBg 
                            : borderColor,
                        },
                      ]}
                      onPress={() => setSelectedFarmId(farm.id)}
                    >
                      <MaterialCommunityIcons
                        name="barn"
                        size={20}
                        color={selectedFarmId === farm.id ? '#fff' : iconColor}
                      />
                      <View style={styles.farmInfo}>
                        <Text
                          style={[
                            styles.farmName,
                            { color: selectedFarmId === farm.id ? '#fff' : textColor },
                          ]}
                        >
                          {farm.name}
                        </Text>
                        {farm.address && (
                          <Text
                            style={[
                              styles.farmAddress,
                              { color: selectedFarmId === farm.id ? '#e0e0e0' : (darkMode ? '#888' : '#666') },
                            ]}
                            numberOfLines={1}
                          >
                            {farm.address}
                          </Text>
                        )}
                      </View>
                      {selectedFarmId === farm.id && (
                        <MaterialCommunityIcons name="check-circle" size={20} color="#fff" />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Saat Seçimi */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Saat *</Text>
              <Pressable
                style={[styles.timeButton, { backgroundColor: inputBg, borderColor }]}
                onPress={() => setShowTimePicker(true)}
              >
                <MaterialCommunityIcons name="clock-outline" size={20} color={iconColor} />
                <Text style={[styles.timeText, { color: textColor }]}>
                  {formatTime(time)}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={iconColor} />
              </Pressable>

              {showTimePicker && (
                <DateTimePicker
                  value={time}
                  mode="time"
                  is24Hour={true}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleTimeChange}
                />
              )}
            </View>
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: borderColor }]}>
            <Pressable
              style={[styles.cancelButton, { borderColor }]}
              onPress={onClose}
            >
              <Text style={[styles.cancelButtonText, { color: textColor }]}>İptal</Text>
            </Pressable>
            <Pressable
              style={[
                styles.saveButton,
                { backgroundColor: buttonBg },
                loading && styles.buttonDisabled,
              ]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.saveButtonText, { color: '#fff' }]}>Kaydet</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '75%',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 10,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  threatTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  threatTypeButton: {
    flex: 1,
    minWidth: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  threatTypeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loading: {
    marginVertical: 20,
  },
  emptyState: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  farmList: {
    gap: 10,
  },
  farmItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  farmInfo: {
    flex: 1,
  },
  farmName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  farmAddress: {
    fontSize: 12,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  timeText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default AddAlarmModal;



