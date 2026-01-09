import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { addFarm } from '../services/farmService';
import { getAddressFromCoordinates, getCurrentLocation } from '../services/geocodingService';

const AddFarmModal = ({ visible, onClose, onFarmAdded, mapRegion, selectedLocation, onLocationSelect, darkMode = false }) => {
  const [farmName, setFarmName] = useState('');
  const [mahalle, setMahalle] = useState('');
  const [sokak, setSokak] = useState('');
  const [cadde, setCadde] = useState('');
  const [binaNo, setBinaNo] = useState('');
  const [il, setIl] = useState('');
  const [ilce, setIlce] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [loadingCurrentLocation, setLoadingCurrentLocation] = useState(false);
  const [errors, setErrors] = useState({});
  const [selectedCoordinates, setSelectedCoordinates] = useState(null);

  useEffect(() => {
    if (!visible) {
      // Modal kapandığında formu temizle
      setFarmName('');
      setMahalle('');
      setSokak('');
      setCadde('');
      setBinaNo('');
      setIl('');
      setIlce('');
      setErrors({});
      setSelectedCoordinates(null);
    }
  }, [visible]);

  // Haritadan konum seçildiğinde - sadece koordinatları güncelle, adres alanını değiştirme
  useEffect(() => {
    if (selectedLocation && visible) {
      console.log('AddFarmModal: selectedLocation güncellendi:', selectedLocation);
      setSelectedCoordinates(selectedLocation);
      // Adres alanını otomatik değiştirme - kullanıcı isterse "Seçilen Konumdan Adres Al" butonuna basabilir
    }
  }, [selectedLocation, visible]);

  // Seçilen konumdan adres çözümle (opsiyonel)
  const handleGetAddressFromLocation = async (location) => {
    if (!location) return;
    
    setLoadingAddress(true);
    try {
      const result = await getAddressFromCoordinates(
        location.latitude,
        location.longitude
      );
      
      if (result.success && result.components) {
        // OpenStreetMap adres bileşenlerini ayrıştır
        const address = result.components;
        
        // OpenStreetMap formatına göre parse et
        let parsedMahalle = address.neighbourhood || address.suburb || address.village || address.hamlet || '';
        let parsedSokak = address.road || '';
        let parsedCadde = address.road || '';
        let parsedBinaNo = address.house_number || '';
        let parsedIl = address.state || address.region || '';
        let parsedIlce = address.county || address.city || address.town || address.municipality || '';
        
        // Eğer ilçe city/town/municipality'de ise ve county yoksa
        if (!parsedIlce && (address.city || address.town || address.municipality)) {
          parsedIlce = address.city || address.town || address.municipality;
        }
        
        // Eğer parse edilemediyse tam adresi il'e koy
        if (!parsedIl && result.address) {
          parsedIl = result.address;
        }
        
        setMahalle(parsedMahalle);
        setSokak(parsedSokak);
        setCadde(parsedCadde);
        setBinaNo(parsedBinaNo);
        setIl(parsedIl);
        setIlce(parsedIlce);
        
        // Marker'ı güncelle - selectedCoordinates'ı güncelle ve MapScreen'e bildir
        setSelectedCoordinates(location);
        if (onLocationSelect) {
          console.log('AddFarmModal: Marker güncelleniyor, konum:', location);
          onLocationSelect(location);
        }
      } else {
        // Adres bulunamadı ama yine de marker'ı güncelle
        setSelectedCoordinates(location);
        if (onLocationSelect) {
          console.log('AddFarmModal: Adres bulunamadı ama marker güncelleniyor, konum:', location);
          onLocationSelect(location);
        }
      }
      // Adres bulunamazsa boş bırak, kullanıcı manuel girer
    } catch (error) {
      console.error('Adres yüklenirken hata:', error);
      // Hata durumunda bile marker'ı güncelle
      setSelectedCoordinates(location);
      if (onLocationSelect) {
        onLocationSelect(location);
      }
    } finally {
      setLoadingAddress(false);
    }
  };

  // "Adresi Konumdan Al" butonu için
  const handleGetAddressFromSelectedLocation = async () => {
    const locationToUse = selectedCoordinates || selectedLocation || mapRegion;
    console.log('Seçilen Konumdan Adres Al butonuna basıldı, kullanılacak konum:', locationToUse);
    if (locationToUse && locationToUse.latitude && locationToUse.longitude) {
      // Önce marker'ı güncelle
      setSelectedCoordinates(locationToUse);
      if (onLocationSelect) {
        console.log('AddFarmModal: Marker güncelleniyor (buton), konum:', locationToUse);
        onLocationSelect(locationToUse);
      }
      // Sonra adres al
      await handleGetAddressFromLocation(locationToUse);
    } else {
      Alert.alert('Uyarı', 'Lütfen önce harita üzerinden bir konum seçin');
    }
  };

  // Adres alanlarından konum bul (adres arama)
  const handleSearchFromAddress = async () => {
    // Adres bilgilerini birleştir - öncelik sırası: İlçe, İl, Mahalle, Sokak, Cadde
    const addressParts = [];
    
    // Önce ilçe ve il (en önemli)
    if (ilce) addressParts.push(ilce);
    if (il) addressParts.push(il);
    
    // Sonra detaylar
    if (mahalle) addressParts.push(mahalle);
    if (sokak) addressParts.push(sokak);
    if (cadde) addressParts.push(cadde);
    
    if (addressParts.length === 0) {
      Alert.alert('Uyarı', 'Lütfen en az bir adres bilgisi girin (Mahalle, Sokak, Cadde, İlçe veya İl)');
      return;
    }

    // Tüm adres bilgilerini birleştir (gösterim için)
    const fullAddress = addressParts.join(', ') + ', Türkiye';
    
    console.log('🔍 Adres alanlarından arama yapılıyor');
    console.log('📝 Girilen bilgiler:', {
      mahalle,
      sokak,
      cadde,
      ilce,
      il,
    });

    setLoadingAddress(true);
    try {
      const { searchAddress } = await import('../services/geocodingService');
      const result = await searchAddress(fullAddress, { ilce, il, mahalle, sokak, cadde });
      
      if (result.success) {
        const location = {
          latitude: result.latitude,
          longitude: result.longitude,
        };
        
        // Marker'ı güncelle
        setSelectedCoordinates(location);
        if (onLocationSelect) {
          console.log('AddFarmModal: Adres aramasından marker güncelleniyor, konum:', location);
          onLocationSelect(location);
        }
        
        Alert.alert('Başarılı', `Konum bulundu: ${result.address || fullAddress}`);
      } else {
        Alert.alert('Hata', result.error || 'Adres bulunamadı. Lütfen adres bilgilerini kontrol edin.');
      }
    } catch (error) {
      console.error('Adres arama hatası:', error);
      Alert.alert('Hata', 'Adres aranırken bir hata oluştu. Lütfen Google Maps API key\'inizin doğru olduğundan emin olun.');
    } finally {
      setLoadingAddress(false);
    }
  };

  // "Mevcut Konumumu Kullan" butonu için
  const handleUseCurrentLocation = async () => {
    setLoadingCurrentLocation(true);
    try {
      const result = await getCurrentLocation();
      
      if (result.success) {
        const location = {
          latitude: result.latitude,
          longitude: result.longitude,
        };
        
        // Seçilen konumu güncelle
        setSelectedCoordinates(location);
        
        // MapScreen'e bildir (haritayı bu konuma odakla)
        if (onLocationSelect) {
          onLocationSelect(location);
        }
        
        // Adres alanını otomatik doldurma - kullanıcı isterse "Seçilen Konumdan Adres Al" butonuna basabilir
      } else {
        Alert.alert('Hata', result.error || 'Konum alınamadı');
      }
    } catch (error) {
      console.error('Konum alınırken hata:', error);
      Alert.alert('Hata', 'Konum alınırken bir hata oluştu');
    } finally {
      setLoadingCurrentLocation(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!farmName.trim()) {
      newErrors.farmName = 'Çiftlik/ahır adı gereklidir';
    }
    
    if (!selectedCoordinates && !mapRegion) {
      newErrors.location = 'Lütfen harita üzerinden bir konum seçin';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    // Konum kontrolü - önce selectedCoordinates (haritadan seçilen), sonra selectedLocation prop'u, en son mapRegion
    const locationToUse = selectedCoordinates || selectedLocation || mapRegion;
    
    console.log('Kayıt öncesi kontrol:');
    console.log('- selectedCoordinates:', selectedCoordinates);
    console.log('- selectedLocation prop:', selectedLocation);
    console.log('- mapRegion:', mapRegion);
    console.log('- locationToUse:', locationToUse);
    
    if (!locationToUse || !locationToUse.latitude || !locationToUse.longitude) {
      Alert.alert('Hata', 'Lütfen harita üzerinden bir konum seçin');
      return;
    }

    // Konum net değilse uyarı göster (çok geniş zoom seviyesi)
    if (mapRegion && (mapRegion.latitudeDelta > 0.1 || mapRegion.longitudeDelta > 0.1)) {
      Alert.alert(
        'Uyarı',
        'Seçilen konum çok geniş bir alanı kapsıyor. Daha net bir konum seçmek için haritayı yakınlaştırın.',
        [
          { text: 'İptal', style: 'cancel' },
          { text: 'Yine de Kaydet', onPress: () => proceedWithSave(locationToUse) },
        ]
      );
      return;
    }

    proceedWithSave(locationToUse);
  };

  const proceedWithSave = async (locationToUse) => {
    setLoading(true);
    try {
      console.log('💾 Kayıt başlıyor...');
      console.log('📍 Kaydedilecek konum:', locationToUse);
      console.log('📍 selectedCoordinates:', selectedCoordinates);
      console.log('📍 selectedLocation prop:', selectedLocation);
      console.log('📍 mapRegion:', mapRegion);
      
      if (!locationToUse || !locationToUse.latitude || !locationToUse.longitude) {
        Alert.alert('Hata', 'Geçerli bir konum seçilmedi. Lütfen harita üzerinden bir konum seçin.');
        setLoading(false);
        return;
      }

      // Koordinatları kontrol et
      const lat = parseFloat(locationToUse.latitude);
      const lng = parseFloat(locationToUse.longitude);
      
      if (isNaN(lat) || isNaN(lng)) {
        Alert.alert('Hata', 'Geçersiz koordinatlar. Lütfen harita üzerinden bir konum seçin.');
        setLoading(false);
        return;
      }
      
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        Alert.alert('Hata', 'Koordinatlar geçerli aralıkta değil. Lütfen harita üzerinden bir konum seçin.');
        setLoading(false);
        return;
      }

      // Adres bilgilerini birleştir
      const fullAddress = [
        mahalle && `Mahalle: ${mahalle}`,
        sokak && `Sokak: ${sokak}`,
        cadde && `Cadde: ${cadde}`,
        binaNo && `Bina No: ${binaNo}`,
        ilce && `İlçe: ${ilce}`,
        il && `İl: ${il}`,
      ].filter(Boolean).join(', ');

      console.log('💾 Kaydedilecek çiftlik bilgileri:');
      console.log('  - Ad:', farmName.trim());
      console.log('  - Enlem:', lat);
      console.log('  - Boylam:', lng);
      console.log('  - Adres:', fullAddress);

      const result = await addFarm({
        name: farmName.trim(),
        latitude: lat,
        longitude: lng,
        address: fullAddress || '',
      });

      if (result.success) {
        console.log('Çiftlik başarıyla kaydedildi:', result.farm);
        Alert.alert('Başarılı', 'Çiftlik/ahır başarıyla eklendi');
        if (onFarmAdded) {
          onFarmAdded(result.farm);
        }
        onClose();
      }
    } catch (error) {
      console.error('Çiftlik kaydedilirken hata:', error);
      Alert.alert('Hata', error.message || 'Çiftlik eklenirken bir hata oluştu');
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
  const buttonText = '#fff';

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <Pressable style={styles.overlay} onPress={onClose} />
        <View style={[styles.modalContent, { backgroundColor }]}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={[styles.title, { color: textColor }]}>Yeni Çiftlik/Ahır Ekle</Text>
              {!selectedCoordinates && (
                <Text style={[styles.headerHint, { color: darkMode ? '#888' : '#666' }]}>
                  Haritaya tıklayarak konum seçin
                </Text>
              )}
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={iconColor} />
            </Pressable>
          </View>

          <ScrollView 
            style={styles.scrollView} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: textColor }]}>
                  Çiftlik/Ahır Adı *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    errors.farmName && styles.inputError,
                  ]}
                  placeholder="Örn: Ana Çiftlik, Ahır 1"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={farmName}
                  onChangeText={(text) => {
                    setFarmName(text);
                    if (errors.farmName) {
                      setErrors({ ...errors, farmName: null });
                    }
                  }}
                />
                {errors.farmName && (
                  <Text style={styles.errorText}>{errors.farmName}</Text>
                )}
              </View>

              {/* Adres Alanları */}
              <View style={styles.inputContainer}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: textColor }]}>Adres Bilgileri</Text>
                  {loadingAddress && (
                    <ActivityIndicator size="small" color={iconColor} style={styles.loadingIcon} />
                  )}
                </View>
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                  ]}
                  placeholder="Mahalle"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={mahalle}
                  onChangeText={setMahalle}
                />
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    styles.inputMargin,
                  ]}
                  placeholder="Sokak"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={sokak}
                  onChangeText={setSokak}
                />
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    styles.inputMargin,
                  ]}
                  placeholder="Cadde"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={cadde}
                  onChangeText={setCadde}
                />
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    styles.inputMargin,
                  ]}
                  placeholder="Bina No"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={binaNo}
                  onChangeText={setBinaNo}
                  keyboardType="numeric"
                />
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    styles.inputMargin,
                  ]}
                  placeholder="İlçe"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={ilce}
                  onChangeText={setIlce}
                />
                
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: inputBg, color: textColor, borderColor },
                    styles.inputMargin,
                  ]}
                  placeholder="İl"
                  placeholderTextColor={darkMode ? '#666' : '#999'}
                  value={il}
                  onChangeText={setIl}
                />
                
                <View style={styles.buttonRow}>
                  {(selectedCoordinates || mapRegion) && (
                    <Pressable
                      style={[styles.getAddressButton, { backgroundColor: darkMode ? '#2D5016' : '#2D5016' }, styles.inputMargin, styles.halfButton]}
                      onPress={handleGetAddressFromSelectedLocation}
                      disabled={loadingAddress}
                    >
                      <MaterialCommunityIcons name="map-marker" size={16} color="#fff" />
                      <Text style={styles.getAddressButtonText}>
                        {loadingAddress ? 'Alınıyor...' : 'Konumdan Adres Al'}
                      </Text>
                    </Pressable>
                  )}
                  
                  {(mahalle || sokak || cadde || ilce || il) && (
                    <Pressable
                      style={[styles.getAddressButton, { backgroundColor: darkMode ? '#1E40AF' : '#1E40AF' }, styles.inputMargin, styles.halfButton]}
                      onPress={handleSearchFromAddress}
                      disabled={loadingAddress}
                    >
                      <MaterialCommunityIcons name="magnify" size={16} color="#fff" />
                      <Text style={styles.getAddressButtonText}>
                        {loadingAddress ? 'Aranıyor...' : 'Adresten Konum Bul'}
                      </Text>
                    </Pressable>
                  )}
                </View>
                <Text style={[styles.helperText, { color: darkMode ? '#888' : '#666' }]}>
                  Adres bilgilerini girin ve "Adresten Konum Bul" butonuna basın, veya harita üzerinden konum seçip "Konumdan Adres Al" butonuna basın
                </Text>
              </View>

              {/* Mevcut Konumumu Kullan Butonu */}
              <View style={styles.inputContainer}>
                <Pressable
                  style={[styles.currentLocationButton, { backgroundColor: darkMode ? '#2D5016' : '#2D5016' }]}
                  onPress={handleUseCurrentLocation}
                  disabled={loadingCurrentLocation}
                >
                  {loadingCurrentLocation ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <MaterialCommunityIcons name="crosshairs-gps" size={18} color="#fff" />
                  )}
                  <Text style={styles.currentLocationButtonText}>
                    {loadingCurrentLocation ? 'Konum alınıyor...' : 'Mevcut Konumumu Kullan'}
                  </Text>
                </Pressable>
              </View>

              {/* Seçilen Konum Bilgisi */}
              {(selectedCoordinates || mapRegion) && (
                <View style={styles.locationInfo}>
                  <MaterialCommunityIcons name="map-marker" size={20} color={iconColor} />
                  <View style={styles.locationTextContainer}>
                    <Text style={[styles.locationText, { color: darkMode ? '#888' : '#666' }]}>
                      {selectedCoordinates 
                        ? `Seçilen Konum: ${selectedCoordinates.latitude.toFixed(6)}, ${selectedCoordinates.longitude.toFixed(6)}`
                        : `Harita Konumu: ${mapRegion.latitude.toFixed(6)}, ${mapRegion.longitude.toFixed(6)}`
                      }
                    </Text>
                    {!selectedCoordinates && (
                      <Text style={[styles.locationHint, { color: darkMode ? '#666' : '#999' }]}>
                        Haritaya tıklayarak konum seçin
                      </Text>
                    )}
                  </View>
                </View>
              )}

              {errors.location && (
                <Text style={styles.errorText}>{errors.location}</Text>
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
              style={[styles.saveButton, { backgroundColor: buttonBg }, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={buttonText} />
              ) : (
                <Text style={[styles.saveButtonText, { color: buttonText }]}>Kaydet</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
  headerContent: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerHint: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  closeButton: {
    padding: 5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  loadingIcon: {
    marginLeft: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  inputMargin: {
    marginTop: 10,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 5,
  },
  helperText: {
    fontSize: 12,
    marginTop: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  getAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  halfButton: {
    flex: 1,
  },
  getAddressButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  currentLocationButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
    padding: 10,
    backgroundColor: 'rgba(45, 80, 22, 0.1)',
    borderRadius: 8,
  },
  locationTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  locationText: {
    fontSize: 12,
    marginBottom: 4,
  },
  locationHint: {
    fontSize: 11,
    fontStyle: 'italic',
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
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default AddFarmModal;

