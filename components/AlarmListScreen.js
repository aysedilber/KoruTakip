import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getNearbyAlarms, deleteAlarm } from '../services/alarmService';
import { getActiveFarm } from '../services/farmService';

const AlarmListScreen = ({ visible, onClose, darkMode = false }) => {
  const [alarms, setAlarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFarm, setActiveFarm] = useState(null);

  useEffect(() => {
    if (visible) {
      loadAlarms();
    }
  }, [visible]);

  const loadAlarms = async () => {
    setLoading(true);
    try {
      // Aktif çiftliği al
      const farm = await getActiveFarm();
      setActiveFarm(farm);

      if (farm && farm.latitude && farm.longitude) {
        // Yakındaki alarmları getir (5km içinde)
        const nearbyAlarms = await getNearbyAlarms(
          farm.latitude,
          farm.longitude,
          5000 // 5km
        );
        setAlarms(nearbyAlarms);
      } else {
        setAlarms([]);
      }
    } catch (error) {
      console.error('Alarmlar yüklenirken hata:', error);
      Alert.alert('Hata', 'Alarmlar yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (alarm) => {
    Alert.alert(
      'Alarm Sil',
      'Bu alarmı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAlarm(alarm.id);
              await loadAlarms();
              Alert.alert('Başarılı', 'Alarm silindi');
            } catch (error) {
              Alert.alert('Hata', error.message || 'Alarm silinirken bir hata oluştu');
            }
          },
        },
      ]
    );
  };

  const getThreatTypeLabel = (type) => {
    switch (type) {
      case 'bear':
        return 'Ayı';
      case 'wolf':
        return 'Kurt';
      case 'other':
        return 'Diğer';
      default:
        return 'Bilinmeyen';
    }
  };

  const getThreatTypeIcon = (type) => {
    switch (type) {
      case 'bear':
        return 'bear';
      case 'wolf':
        return 'dog';
      case 'other':
        return 'alert-circle';
      default:
        return 'alert';
    }
  };

  const formatDistance = (distance) => {
    if (distance < 1000) {
      return `${distance}m`;
    }
    return `${(distance / 1000).toFixed(1)}km`;
  };

  const iconColor = darkMode ? '#fff' : '#000';
  const backgroundColor = darkMode ? '#1a1a1a' : '#fff';
  const textColor = darkMode ? '#fff' : '#333';
  const borderColor = darkMode ? '#444' : '#ddd';
  const itemBg = darkMode ? '#2a2a2a' : '#f5f5f5';

  const renderAlarmItem = ({ item }) => (
    <View style={[styles.alarmItem, { backgroundColor: itemBg, borderColor }]}>
      <View style={styles.alarmHeader}>
        <View style={styles.alarmIconContainer}>
          <MaterialCommunityIcons
            name={getThreatTypeIcon(item.threatType)}
            size={24}
            color="#EF4444"
          />
        </View>
        <View style={styles.alarmInfo}>
          <Text style={[styles.alarmTitle, { color: textColor }]}>
            {getThreatTypeLabel(item.threatType)} Tehdidi
          </Text>
          <Text style={[styles.alarmFarm, { color: darkMode ? '#888' : '#666' }]}>
            {item.farmName}
          </Text>
          <View style={styles.alarmDetails}>
            <View style={styles.alarmDetailItem}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={iconColor} />
              <Text style={[styles.alarmDetailText, { color: darkMode ? '#888' : '#666' }]}>
                {item.time}
              </Text>
            </View>
            <View style={styles.alarmDetailItem}>
              <MaterialCommunityIcons name="map-marker-distance" size={14} color={iconColor} />
              <Text style={[styles.alarmDetailText, { color: darkMode ? '#888' : '#666' }]}>
                {formatDistance(item.distance)} uzaklıkta
              </Text>
            </View>
          </View>
        </View>
        <Pressable
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <MaterialCommunityIcons name="delete-outline" size={20} color="#EF4444" />
        </Pressable>
      </View>
    </View>
  );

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
            <View style={styles.headerContent}>
              <Text style={[styles.title, { color: textColor }]}>Yakındaki Alarmlar</Text>
              {activeFarm && (
                <Text style={[styles.subtitle, { color: darkMode ? '#888' : '#666' }]}>
                  {activeFarm.name} çevresindeki alarmlar
                </Text>
              )}
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={iconColor} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={iconColor} />
            </View>
          ) : alarms.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="bell-off" size={48} color={iconColor} />
              <Text style={[styles.emptyText, { color: darkMode ? '#888' : '#666' }]}>
                Yakınlarda alarm yok
              </Text>
              <Text style={[styles.emptySubtext, { color: darkMode ? '#666' : '#999' }]}>
                5km çevresinde aktif alarm bulunmuyor
              </Text>
            </View>
          ) : (
            <FlatList
              data={alarms}
              renderItem={renderAlarmItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={true}
              refreshing={loading}
              onRefresh={loadAlarms}
            />
          )}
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
    height: '70%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerContent: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
  },
  closeButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  listContent: {
    padding: 20,
  },
  alarmItem: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  alarmHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alarmIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alarmInfo: {
    flex: 1,
  },
  alarmTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  alarmFarm: {
    fontSize: 14,
    marginBottom: 8,
  },
  alarmDetails: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  alarmDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alarmDetailText: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
});

export default AlarmListScreen;



