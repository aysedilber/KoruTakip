import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Alert,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getFarms, deleteFarm, setActiveFarm } from '../services/farmService';

const FarmListModal = ({ visible, onClose, onFarmSelect, onFarmEdit, onFarmDeleted, darkMode = false }) => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFarmId, setActiveFarmId] = useState(null);

  useEffect(() => {
    if (visible) {
      loadFarms();
    }
  }, [visible]);

  const loadFarms = async () => {
    setLoading(true);
    try {
      const farmsList = await getFarms();
      setFarms(farmsList);
      
      // Aktif çiftlik ID'sini al
      const { getActiveFarmId } = await import('../services/farmService');
      const activeId = await getActiveFarmId();
      setActiveFarmId(activeId);
    } catch (error) {
      console.error('Çiftlikler yüklenirken hata:', error);
      Alert.alert('Hata', 'Çiftlikler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (farm) => {
    Alert.alert(
      'Çiftlik Sil',
      `"${farm.name}" çiftliğini silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteFarm(farm.id);
              await loadFarms();
              if (onFarmDeleted) {
                onFarmDeleted();
              }
              Alert.alert('Başarılı', 'Çiftlik silindi');
            } catch (error) {
              Alert.alert('Hata', error.message || 'Çiftlik silinirken bir hata oluştu');
            }
          },
        },
      ]
    );
  };

  const handleSetActive = async (farm) => {
    try {
      await setActiveFarm(farm.id);
      setActiveFarmId(farm.id);
      if (onFarmSelect) {
        onFarmSelect(farm);
      }
      Alert.alert('Başarılı', `"${farm.name}" aktif çiftlik olarak ayarlandı`);
    } catch (error) {
      Alert.alert('Hata', error.message || 'Aktif çiftlik ayarlanırken bir hata oluştu');
    }
  };

  const iconColor = darkMode ? '#fff' : '#000';
  const backgroundColor = darkMode ? '#1a1a1a' : '#fff';
  const textColor = darkMode ? '#fff' : '#333';
  const borderColor = darkMode ? '#444' : '#ddd';
  const itemBg = darkMode ? '#2a2a2a' : '#f5f5f5';

  const renderFarmItem = ({ item }) => (
    <View style={[styles.farmItem, { backgroundColor: itemBg, borderColor }]}>
      <View style={styles.farmInfo}>
        <View style={styles.farmHeader}>
          <Text style={[styles.farmName, { color: textColor }]}>{item.name}</Text>
          {item.id === activeFarmId && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Aktif</Text>
            </View>
          )}
        </View>
        {item.address && (
          <Text style={[styles.farmAddress, { color: darkMode ? '#888' : '#666' }]} numberOfLines={2}>
            {item.address}
          </Text>
        )}
        <Text style={[styles.farmCoordinates, { color: darkMode ? '#666' : '#999' }]}>
          {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
        </Text>
      </View>
      
      <View style={styles.farmActions}>
        {item.id !== activeFarmId && (
          <Pressable
            style={[styles.actionButton, styles.activeButton]}
            onPress={() => handleSetActive(item)}
          >
            <MaterialCommunityIcons name="check-circle" size={20} color="#2D5016" />
          </Pressable>
        )}
        <Pressable
          style={[styles.actionButton, styles.editButton]}
          onPress={() => {
            if (onFarmEdit) {
              onFarmEdit(item);
            }
            onClose();
          }}
        >
          <MaterialCommunityIcons name="pencil" size={20} color="#1E40AF" />
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
        >
          <MaterialCommunityIcons name="delete" size={20} color="#EF4444" />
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
            <Text style={[styles.title, { color: textColor }]}>Çiftliklerim</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={iconColor} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={iconColor} />
            </View>
          ) : farms.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="map-marker-off" size={48} color={iconColor} />
              <Text style={[styles.emptyText, { color: darkMode ? '#888' : '#666' }]}>
                Henüz çiftlik eklenmemiş
              </Text>
            </View>
          ) : (
            <FlatList
              data={farms}
              renderItem={renderFarmItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={true}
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
  title: {
    fontSize: 20,
    fontWeight: 'bold',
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
  },
  listContent: {
    padding: 20,
  },
  farmItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  farmInfo: {
    flex: 1,
    marginRight: 10,
  },
  farmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  farmName: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  activeBadge: {
    backgroundColor: '#2D5016',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  farmAddress: {
    fontSize: 13,
    marginBottom: 4,
  },
  farmCoordinates: {
    fontSize: 11,
  },
  farmActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
  },
  activeButton: {
    backgroundColor: 'rgba(45, 80, 22, 0.1)',
  },
  editButton: {
    backgroundColor: 'rgba(30, 64, 175, 0.1)',
  },
  deleteButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
});

export default FarmListModal;

