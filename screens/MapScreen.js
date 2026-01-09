import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Platform, useColorScheme, Appearance, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BreathingCircle from '../components/BreathingCircle';
import ThreatBottomSheet from '../components/ThreatBottomSheet';
import MenuScreen from '../components/MenuScreen';
import SettingsScreen from '../components/SettingsScreen';
import AppearanceSettingsScreen from '../components/AppearanceSettingsScreen';
import NotificationSettingsScreen from '../components/NotificationSettingsScreen';
import PrivacySettingsScreen from '../components/PrivacySettingsScreen';
import HelpSupportScreen from '../components/HelpSupportScreen';
import AboutScreen from '../components/AboutScreen';
import ProfileScreen from '../components/ProfileScreen';
import AlarmFeedbackScreen from '../components/AlarmFeedbackScreen';
import AddFarmModal from '../components/AddFarmModal';
import EditFarmModal from '../components/EditFarmModal';
import FarmListModal from '../components/FarmListModal';
import AddAlarmModal from '../components/AddAlarmModal';
import AlarmListScreen from '../components/AlarmListScreen';
import threats from '../data/threats';
import BottomNavbar from '../components/BottomNavbar';
import TopAdressBar from '../components/TopAdressBar';
import { getFarms, getActiveFarm, setActiveFarm } from '../services/farmService';
import { searchAddress } from '../services/geocodingService';
import { getNearbyAlarms } from '../services/alarmService';

const MapScreen = ({ onLogout }) => {
  // Sensör maksimum algılama uzaklığı (metre cinsinden)
  const MAX_SENSOR_DISTANCE = 5000; // 5km

  const [selectedThreat, setSelectedThreat] = React.useState(null);
  /* selectedThreat -> kullanıcının tıklayıp seçtiği tehdit
     setSelectedThreat -> bu değeri değiştiren fonksiyon
     null -> başlangıç değeri (hiçbir tehdit seçilmemiş)    
  */

  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAppearanceSettings, setShowAppearanceSettings] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [showHelpSupport, setShowHelpSupport] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAlarmFeedback, setShowAlarmFeedback] = useState(false);
  const [distanceThreshold, setDistanceThreshold] = useState(1000); // Varsayılan 1000m
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState('medium'); // small, medium, large

  // Çiftlik yönetimi state'leri
  const [farms, setFarms] = useState([]);
  const [activeFarm, setActiveFarmState] = useState(null);
  const [showAddFarmModal, setShowAddFarmModal] = useState(false);
  const [showEditFarmModal, setShowEditFarmModal] = useState(false);
  const [showFarmListModal, setShowFarmListModal] = useState(false);
  const [showAddAlarmModal, setShowAddAlarmModal] = useState(false);
  const [showAlarmListScreen, setShowAlarmListScreen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.5819,
    longitude: 30.02446,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [searchText, setSearchText] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [alarms, setAlarms] = useState([]);

  // Sistem dark mode'unu algıla
  const systemColorScheme = useColorScheme();
  const isSystemDark = systemColorScheme === 'dark';

  // Harita için kullanılacak dark mode: manuel ayar varsa onu kullan, yoksa sistem temasını kullan
  const [mapDarkMode, setMapDarkMode] = useState(() => {
    // İlk render'da sistem temasını kullan
    return systemColorScheme === 'dark';
  });
  const [darkModePreference, setDarkModePreference] = useState(null); // null = sistem, true/false = manuel
  const [mapKey, setMapKey] = useState(0); // Haritayı yeniden render etmek için

  const mapRef = React.useRef(null);
  /* Haritaya erişmek için referans */

  // Sistem teması değiştiğinde haritayı güncelle
  useEffect(() => {
    if (darkModePreference === null) {
      // Sistem temasını kullan
      setMapDarkMode(isSystemDark);
    }
  }, [isSystemDark, darkModePreference]);

  // Sistem teması değişikliğini dinle (Appearance API ile)
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (darkModePreference === null) {
        // Manuel ayar yoksa sistem temasını kullan
        setMapDarkMode(colorScheme === 'dark');
      }
    });

    return () => subscription.remove();
  }, [darkModePreference]);

  // Ayarları yükle
  useEffect(() => {
    loadSettings();
    loadFarms();
    loadAlarms();
  }, []);

  // Alarmları yükle
  const loadAlarms = async () => {
    try {
      const farm = await getActiveFarm();
      if (farm && farm.latitude && farm.longitude) {
        const nearbyAlarms = await getNearbyAlarms(
          farm.latitude,
          farm.longitude,
          5000 // 5km
        );
        setAlarms(nearbyAlarms);
      }
    } catch (error) {
      console.error('Alarmlar yüklenirken hata:', error);
    }
  };

  // Aktif çiftlik değiştiğinde alarmları yeniden yükle
  useEffect(() => {
    if (activeFarm) {
      loadAlarms();
    }
  }, [activeFarm]);

  // Çiftlikleri yükle
  const loadFarms = async () => {
    try {
      const farmsList = await getFarms();
      setFarms(farmsList);
      
      const active = await getActiveFarm();
      setActiveFarmState(active);
      
      // Aktif çiftlik varsa haritayı oraya odakla
      if (active && mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: active.latitude,
          longitude: active.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }, 1000);
      }
    } catch (error) {
      console.error('Çiftlikler yüklenirken hata:', error);
    }
  };

  // Harita dark mode değiştiğinde haritayı güncelle
  useEffect(() => {
    // Harita stilini değiştirmek için key'i değiştir (tamamen yeniden render)
    setMapKey(prev => prev + 1);
    console.log('🗺️ Map dark mode changed:', mapDarkMode);
    console.log('🗺️ Map style will be:', mapDarkMode ? 'DARK' : 'LIGHT');
    console.log('🗺️ Map style array length:', mapDarkMode ? darkMapStyle.length : lightMapStyle.length);
  }, [mapDarkMode]);

  const loadSettings = async () => {
    try {
      const savedThreshold = await AsyncStorage.getItem('distanceThreshold');
      if (savedThreshold) {
        const threshold = parseInt(savedThreshold);
        if (threshold <= MAX_SENSOR_DISTANCE) {
          setDistanceThreshold(threshold);
        }
      }
      
      const savedDarkMode = await AsyncStorage.getItem('darkMode');
      if (savedDarkMode !== null) {
        const isDark = savedDarkMode === 'true';
        setDarkMode(isDark);
        setMapDarkMode(isDark);
        setDarkModePreference(isDark); // Manuel ayar var
      } else {
        // Kaydedilmiş ayar yoksa sistem temasını kullan
        setMapDarkMode(isSystemDark);
        setDarkModePreference(null);
      }
      
      const savedFontSize = await AsyncStorage.getItem('fontSize');
      if (savedFontSize) {
        setFontSize(savedFontSize);
      }
    } catch (error) {
      console.log('Ayarlar yüklenirken hata:', error);
    }
  };

  const handleThresholdChange = async (newThreshold) => {
    setDistanceThreshold(newThreshold);
    try {
      await AsyncStorage.setItem('distanceThreshold', newThreshold.toString());
    } catch (error) {
      console.log('Ayar kaydedilirken hata:', error);
    }
  };

  const handleDarkModeChange = async (newDarkMode) => {
    setDarkMode(newDarkMode);
    setMapDarkMode(newDarkMode);
    setDarkModePreference(newDarkMode); // Manuel ayar yapıldı
    try {
      await AsyncStorage.setItem('darkMode', newDarkMode.toString());
    } catch (error) {
      console.log('Ayar kaydedilirken hata:', error);
    }
  };

  const handleFontSizeChange = async (newFontSize) => {
    setFontSize(newFontSize);
    try {
      await AsyncStorage.setItem('fontSize', newFontSize);
    } catch (error) {
      console.log('Ayar kaydedilirken hata:', error);
    }
  };

  // Arama fonksiyonu
  const handleSearch = async () => {
    if (!searchText.trim()) {
      return;
    }

    try {
      const result = await searchAddress(searchText);
      
      if (result.success) {
        // Haritayı bulunan konuma odakla
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            latitude: result.latitude,
            longitude: result.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }, 1000);
        }
        
        // Harita region'ını güncelle
        setMapRegion({
          latitude: result.latitude,
          longitude: result.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } else {
        Alert.alert('Hata', result.error || 'Adres bulunamadı');
      }
    } catch (error) {
      console.error('Arama hatası:', error);
      Alert.alert('Hata', 'Arama yapılırken bir hata oluştu');
    }
  };

  // Çiftlik eklendiğinde
  const handleFarmAdded = async (newFarm) => {
    console.log('🗺️ Yeni çiftlik eklendi:', newFarm);
    console.log('🗺️ Çiftlik koordinatları:', newFarm.latitude, newFarm.longitude);
    
    await loadFarms();
    
    // Yeni eklenen çiftliği aktif yap
    await setActiveFarm(newFarm.id);
    setActiveFarmState(newFarm);
    setSelectedLocation(null); // Seçilen konumu temizle
    
    // Haritayı yeni çiftliğe odakla - kaydedilen konuma git
    if (mapRef.current && newFarm.latitude && newFarm.longitude) {
      const lat = parseFloat(newFarm.latitude);
      const lng = parseFloat(newFarm.longitude);
      
      console.log('🗺️ Harita animasyonu başlatılıyor:', lat, lng);
      
      // Region'ı güncelle
      const newRegion = {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };
      
      setMapRegion(newRegion);
      
      // Haritayı animasyonla güncelle
      mapRef.current.animateToRegion(newRegion, 1000);
    }
  };

  // Harita region değiştiğinde
  const handleRegionChangeComplete = (region) => {
    setMapRegion(region);
  };

  // Haritaya tıklandığında konum seç
  const handleMapPress = (event) => {
    if (showAddFarmModal) {
      // Modal açıksa, tıklanan konumu seç
      const coordinate = event.nativeEvent.coordinate;
      if (coordinate) {
        const newLocation = { 
          latitude: coordinate.latitude, 
          longitude: coordinate.longitude 
        };
        console.log('Haritaya tıklandı, yeni konum:', newLocation);
        setSelectedLocation(newLocation);
        
        // Haritayı seçilen konuma odakla
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            latitude: coordinate.latitude,
            longitude: coordinate.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }, 300);
        }
      }
    }
  };

  // Marker'lara tıklanınca da konum seç (modal açıkken)
  const handleMarkerPress = (coordinate) => {
    if (showAddFarmModal && coordinate) {
      const newLocation = {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      };
      console.log('Marker\'a tıklandı, yeni konum:', newLocation);
      setSelectedLocation(newLocation);
      
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }, 300);
      }
    }
  };

  // Konum seçildiğinde haritayı güncelle (AddFarmModal'dan çağrılır)
  const handleLocationSelect = (location) => {
    console.log('MapScreen: handleLocationSelect çağrıldı, konum:', location);
    if (location && location.latitude && location.longitude) {
      setSelectedLocation(location);
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }, 500);
      }
    }
  };

  // Çiftlik listesi modalını aç
  const handleFarmSelect = () => {
    setShowFarmListModal(true);
  };

  // Çiftlik düzenleme
  const handleFarmEdit = (farm) => {
    setEditingFarm(farm);
    setSelectedLocation({
      latitude: farm.latitude,
      longitude: farm.longitude,
    });
    setShowEditFarmModal(true);
  };

  // Çiftlik güncellendiğinde
  const handleFarmUpdated = async (updatedFarm) => {
    await loadFarms();
    // Güncellenen çiftlik aktifse, state'i güncelle
    if (updatedFarm.id === activeFarm?.id) {
      setActiveFarmState(updatedFarm);
    }
    
    // Haritayı güncellenen çiftliğe odakla
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: updatedFarm.latitude,
        longitude: updatedFarm.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  // Çiftlik seçildiğinde (listeden)
  const handleFarmSelected = async (farm) => {
    await setActiveFarm(farm.id);
    setActiveFarmState(farm);
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: farm.latitude,
        longitude: farm.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };


  // Dark mode renkleri
  const theme = {
    background: darkMode ? '#1a1a1a' : '#fff',
    text: darkMode ? '#fff' : '#333',
    card: darkMode ? '#2a2a2a' : '#fff',
    border: darkMode ? '#444' : '#eee',
    input: darkMode ? '#333' : '#F5F5F5',
  };

  // Dark mode için harita stili (Google Maps JSON format) - Daha koyu ve kapsamlı
  // customMapStyle her zaman bir array olmalı, null olamaz
  const darkMapStyle = [
    {
      "elementType": "geometry",
      "stylers": [{ "color": "#1d1d1d" }]
    },
    {
      "elementType": "labels.icon",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#6b6b6b" }]
    },
    {
      "elementType": "labels.text.stroke",
      "stylers": [{ "color": "#1d1d1d" }]
    },
    {
      "featureType": "all",
      "elementType": "geometry",
      "stylers": [{ "color": "#1d1d1d" }]
    },
    {
      "featureType": "all",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#6b6b6b" }]
    },
    {
      "featureType": "all",
      "elementType": "labels.text.stroke",
      "stylers": [{ "color": "#1d1d1d" }]
    },
    {
      "featureType": "administrative",
      "elementType": "geometry",
      "stylers": [{ "color": "#2d2d2d" }]
    },
    {
      "featureType": "administrative.country",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#8a8a8a" }]
    },
    {
      "featureType": "administrative.land_parcel",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "administrative.locality",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#9a9a9a" }]
    },
    {
      "featureType": "landscape",
      "elementType": "geometry",
      "stylers": [{ "color": "#1a1a1a" }]
    },
    {
      "featureType": "poi",
      "elementType": "geometry",
      "stylers": [{ "color": "#2a2a2a" }]
    },
    {
      "featureType": "poi",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#6b6b6b" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry",
      "stylers": [{ "color": "#151515" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#5a5a5a" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "labels.text.stroke",
      "stylers": [{ "color": "#1a1a1a" }]
    },
    {
      "featureType": "road",
      "elementType": "geometry",
      "stylers": [{ "color": "#2a2a2a" }]
    },
    {
      "featureType": "road",
      "elementType": "geometry.fill",
      "stylers": [{ "color": "#2a2a2a" }]
    },
    {
      "featureType": "road",
      "elementType": "geometry.stroke",
      "stylers": [{ "color": "#3a3a3a" }]
    },
    {
      "featureType": "road",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#7a7a7a" }]
    },
    {
      "featureType": "road.arterial",
      "elementType": "geometry",
      "stylers": [{ "color": "#333333" }]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry",
      "stylers": [{ "color": "#3a3a3a" }]
    },
    {
      "featureType": "road.highway.controlled_access",
      "elementType": "geometry",
      "stylers": [{ "color": "#4a4a4a" }]
    },
    {
      "featureType": "road.local",
      "elementType": "geometry",
      "stylers": [{ "color": "#2a2a2a" }]
    },
    {
      "featureType": "road.local",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#6a6a6a" }]
    },
    {
      "featureType": "transit",
      "elementType": "geometry",
      "stylers": [{ "color": "#2a2a2a" }]
    },
    {
      "featureType": "transit",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#6b6b6b" }]
    },
    {
      "featureType": "water",
      "elementType": "geometry",
      "stylers": [{ "color": "#0a0a0a" }]
    },
    {
      "featureType": "water",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#3a3a3a" }]
    }
  ];

  // Light mode için boş stil (default harita görünümü)
  const lightMapStyle = [];

  // Harita render fonksiyonu - dark mode değiştiğinde tamamen yeniden oluşturulur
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

  // Mesafe eşiğine göre tehditleri filtrele
  const getFilteredThreats = () => {
    if (!activeFarm || !activeFarm.latitude || !activeFarm.longitude) {
      return threats; // Aktif çiftlik yoksa tüm tehditleri göster
    }

    return threats.filter(threat => {
      const distance = calculateDistance(
        activeFarm.latitude,
        activeFarm.longitude,
        threat.latitude,
        threat.longitude
      );
      return distance <= distanceThreshold;
    });
  };

  // Mesafe eşiğine göre alarmları filtrele
  const getFilteredAlarms = () => {
    if (!activeFarm || !activeFarm.latitude || !activeFarm.longitude) {
      return alarms; // Aktif çiftlik yoksa tüm alarmları göster
    }

    return alarms.filter(alarm => {
      // Alarm zaten distance bilgisi içeriyor
      return alarm.distance <= distanceThreshold;
    });
  };

  const renderMap = () => {
    const currentMapStyle = mapDarkMode ? darkMapStyle : lightMapStyle;
    const filteredThreats = getFilteredThreats();
    const filteredAlarms = getFilteredAlarms();
    console.log('🗺️ Rendering map with style:', mapDarkMode ? 'DARK' : 'LIGHT', 'Style length:', currentMapStyle.length);
    console.log('📏 Mesafe eşiği:', distanceThreshold, 'm');
    console.log('⚠️ Filtrelenmiş tehdit sayısı:', filteredThreats.length, '/', threats.length);
    console.log('🔔 Filtrelenmiş alarm sayısı:', filteredAlarms.length, '/', alarms.length);
    
    return (
      <MapView
        ref={mapRef}
        key={`map-${mapDarkMode ? 'dark' : 'light'}-${mapKey}`} // Dark mode değiştiğinde haritayı tamamen yeniden render et
        style={{ flex: 1 }} /* bulunduğu alanın tamamını kapla demek */
        customMapStyle={currentMapStyle}
        mapType="standard"
        showsUserLocation={false}
        showsMyLocationButton={false}
        initialRegion={{
          latitude: 37.5819, 
          longitude: 30.02446,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        region={mapRegion}
        onRegionChangeComplete={handleRegionChangeComplete}
        onPress={handleMapPress}
        onLongPress={handleMapPress}
        onMapReady={() => {
            const coordinates = [
              ...farms.map(farm => ({
                latitude: farm.latitude,
                longitude: farm.longitude,
              })),
              ...threats.map(threat => ({
                latitude: threat.latitude,
                longitude: threat.longitude,
              })),
            ];
            if (coordinates.length > 0 && mapRef.current) {
              mapRef.current.fitToCoordinates(coordinates, {
                edgePadding: {
                  top: 80,
                  right: 80,
                  bottom: 200,
                  left: 80,
                },
                animated: true,
              });
            }
        }}
      >
        {/* SEÇİLEN KONUM MARKER'I (Modal açıkken) */}
        {showAddFarmModal && selectedLocation && selectedLocation.latitude && selectedLocation.longitude && (
          <Marker
            key={`selected-${selectedLocation.latitude}-${selectedLocation.longitude}`}
            coordinate={{
              latitude: selectedLocation.latitude,
              longitude: selectedLocation.longitude,
            }}
            title="Seçilen Konum"
            description="Çiftlik/ahır bu konuma eklenecek"
            pinColor="red"
            draggable={true}
            onDragEnd={(e) => {
              const newLocation = {
                latitude: e.nativeEvent.coordinate.latitude,
                longitude: e.nativeEvent.coordinate.longitude,
              };
              console.log('Marker sürüklendi, yeni konum:', newLocation);
              setSelectedLocation(newLocation);
            }}
          />
        )}

        {/* ÇİFTLİK MARKER'LARI */}
        {farms.map(farm => (
          <Marker
            key={farm.id}
            coordinate={{
              latitude: farm.latitude,
              longitude: farm.longitude,
            }}
            title={farm.name}
            description={farm.address || 'Çiftlik/Ahır Konumu'}
            pinColor={farm.id === activeFarm?.id ? 'green' : 'blue'}
            onPress={async () => {
              // Modal açıksa ve çiftliğe tıklandıysa, o konumu seç
              if (showAddFarmModal) {
                handleMarkerPress({
                  latitude: farm.latitude,
                  longitude: farm.longitude,
                });
              } else {
                // Çiftliğe tıklandığında aktif yap
                await setActiveFarm(farm.id);
                setActiveFarmState(farm);
              }
            }}
          />
        ))}

        {/* ALARMLAR */}
        {filteredAlarms.map(alarm => (
          <Marker
            key={alarm.id}
            coordinate={{
              latitude: alarm.latitude,
              longitude: alarm.longitude,
            }}
            onPress={() => {
              console.log('Alarm seçildi:', alarm);
              const threatLabel = alarm.threatType === 'bear' ? 'Ayı' : alarm.threatType === 'wolf' ? 'Kurt' : 'Diğer';
              Alert.alert(
                `${threatLabel} Tehdidi`,
                `Ahır: ${alarm.farmName}\nSaat: ${alarm.time}\nMesafe: ${alarm.distance}m`,
                [{ text: 'Tamam' }]
              );
            }}
          >
            <View style={{ alignItems: 'center' }}>
              <MaterialCommunityIcons
                name={alarm.threatType === 'bear' ? 'bear' : alarm.threatType === 'wolf' ? 'dog' : 'alert-circle'}
                size={30}
                color="#EF4444"
              />
            </View>
          </Marker>
        ))}

        {/* TEHDITLER */}
        {filteredThreats.map(threat => (
          <Marker
            key={threat.id} /* Olmazsa hata verir */
            coordinate={{
              latitude: threat.latitude,
              longitude: threat.longitude, 
            }}
            onPress={() =>  {
              console.log('Tehdit Seçildi: ', threat);
              setSelectedThreat(threat);
            }}
          >
            <BreathingCircle />
        </Marker>
      ))}
      </MapView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {renderMap()}
      
      <TopAdressBar 
        darkMode={darkMode}
        activeFarmName={activeFarm?.name}
        searchValue={searchText}
        onSearchChange={setSearchText}
        onSearch={handleSearch}
        onAddFarm={() => setShowAddFarmModal(true)}
        onFarmSelect={handleFarmSelect}
      />

      <ThreatBottomSheet  
        selectedThreat = {selectedThreat}
        onClose = {() => setSelectedThreat(null)}
        darkMode={darkMode}
      ></ThreatBottomSheet>
      
      <MenuScreen
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        onSettingsPress={() => {
          setShowMenu(false);
          setShowSettings(true);
        }}
        onProfilePress={() => {
          setShowMenu(false);
          setShowProfile(true);
        }}
        onAlarmListPress={() => {
          setShowMenu(false);
          setShowAlarmListScreen(true);
        }}
        onDeviceStatusPress={() => {
          setShowMenu(false);
          // Cihaz durumu ekranı gelecekte eklenecek
        }}
        onFeedbackPress={() => {
          setShowMenu(false);
          setShowAlarmFeedback(true);
        }}
        darkMode={darkMode}
      />

      <SettingsScreen
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        onAppearancePress={() => {
          setShowSettings(false);
          setShowAppearanceSettings(true);
        }}
        onNotificationPress={() => {
          setShowSettings(false);
          setShowNotificationSettings(true);
        }}
        onPrivacyPress={() => {
          setShowSettings(false);
          setShowPrivacySettings(true);
        }}
        onHelpPress={() => {
          setShowSettings(false);
          setShowHelpSupport(true);
        }}
        onAboutPress={() => {
          setShowSettings(false);
          setShowAbout(true);
        }}
        onLogout={async () => {
          setShowSettings(false);
          if (onLogout) {
            await onLogout();
          }
        }}
        darkMode={darkMode}
      />

      <AppearanceSettingsScreen
        visible={showAppearanceSettings}
        onClose={() => setShowAppearanceSettings(false)}
        currentThreshold={distanceThreshold}
        maxSensorDistance={MAX_SENSOR_DISTANCE}
        onThresholdChange={handleThresholdChange}
        darkMode={darkMode}
        onDarkModeChange={handleDarkModeChange}
        fontSize={fontSize}
        onFontSizeChange={handleFontSizeChange}
        theme={theme}
      />

      <NotificationSettingsScreen
        visible={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
        darkMode={darkMode}
      />

      <PrivacySettingsScreen
        visible={showPrivacySettings}
        onClose={() => setShowPrivacySettings(false)}
        darkMode={darkMode}
      />

      <HelpSupportScreen
        visible={showHelpSupport}
        onClose={() => setShowHelpSupport(false)}
        darkMode={darkMode}
      />

      <AboutScreen
        visible={showAbout}
        onClose={() => setShowAbout(false)}
        darkMode={darkMode}
      />

      <ProfileScreen
        visible={showProfile}
        onClose={() => setShowProfile(false)}
        onLogout={async () => {
          setShowProfile(false);
          if (onLogout) {
            await onLogout();
          }
        }}
        darkMode={darkMode}
      />

      <AlarmFeedbackScreen
        visible={showAlarmFeedback}
        onClose={() => setShowAlarmFeedback(false)}
        darkMode={darkMode}
      />

      <AddFarmModal
        visible={showAddFarmModal}
        onClose={() => {
          setShowAddFarmModal(false);
          setSelectedLocation(null);
        }}
        onFarmAdded={handleFarmAdded}
        mapRegion={mapRegion}
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationSelect}
        darkMode={darkMode}
      />

      <EditFarmModal
        visible={showEditFarmModal}
        onClose={() => {
          setShowEditFarmModal(false);
          setEditingFarm(null);
          setSelectedLocation(null);
        }}
        farm={editingFarm}
        onFarmUpdated={handleFarmUpdated}
        mapRegion={mapRegion}
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationSelect}
        darkMode={darkMode}
      />

      <FarmListModal
        visible={showFarmListModal}
        onClose={() => setShowFarmListModal(false)}
        onFarmSelect={handleFarmSelected}
        onFarmEdit={handleFarmEdit}
        onFarmDeleted={loadFarms}
        darkMode={darkMode}
      />

      <AddAlarmModal
        visible={showAddAlarmModal}
        onClose={() => setShowAddAlarmModal(false)}
        onAlarmAdded={async (alarm) => {
          console.log('Alarm eklendi:', alarm);
          // Alarmları yeniden yükle
          await loadAlarms();
          Alert.alert('Başarılı', 'Alarm eklendi. Yakındaki çiftlik sahipleri bu alarmı görebilecek.');
        }}
        darkMode={darkMode}
      />

      <AlarmListScreen
        visible={showAlarmListScreen}
        onClose={() => setShowAlarmListScreen(false)}
        darkMode={darkMode}
      />

      <BottomNavbar 
        onMenuPress={() => setShowMenu(true)} 
        onAlarmPress={() => setShowAddAlarmModal(true)}
        darkMode={darkMode}
      />

    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  }
});

export default MapScreen;
