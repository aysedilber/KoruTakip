// Geocoding servisi - Adres arama ve konum çözümleme
// OpenStreetMap Nominatim API kullanıyor (ücretsiz, API key gerektirmez)

// Adres arama (Geocoding) - Adres metninden koordinat bulma
export const searchAddress = async (address, addressDetails = {}) => {
  try {
    // OpenStreetMap Nominatim API kullan (ücretsiz, API key gerektirmez)
    // Türkiye için arama yap
    
    // Adres sorgusunu oluştur - öncelik sırası: mahalle+sokak+ilçe+il > sokak+ilçe+il > ilçe+il > il
    let searchQuery = address;
    let searchQueries = [];
    
    // En spesifik aramadan başla
    if (addressDetails.mahalle && addressDetails.sokak && addressDetails.ilce && addressDetails.il) {
      searchQueries.push(`${addressDetails.mahalle}, ${addressDetails.sokak}, ${addressDetails.ilce}, ${addressDetails.il}, Türkiye`);
    }
    if (addressDetails.sokak && addressDetails.ilce && addressDetails.il) {
      searchQueries.push(`${addressDetails.sokak}, ${addressDetails.ilce}, ${addressDetails.il}, Türkiye`);
    }
    if (addressDetails.mahalle && addressDetails.ilce && addressDetails.il) {
      searchQueries.push(`${addressDetails.mahalle}, ${addressDetails.ilce}, ${addressDetails.il}, Türkiye`);
    }
    if (addressDetails.ilce && addressDetails.il) {
      searchQueries.push(`${addressDetails.ilce}, ${addressDetails.il}, Türkiye`);
    }
    if (addressDetails.il) {
      searchQueries.push(`${addressDetails.il}, Türkiye`);
    }
    
    // Eğer hiçbir spesifik sorgu yoksa, orijinal adresi kullan
    if (searchQueries.length === 0) {
      searchQueries.push(address);
    }
    
    // İlk sorgudan başla (en spesifik)
    searchQuery = searchQueries[0];
    
    console.log('🔍 Adres arama sorgusu:', searchQuery);
    console.log('🔍 Adres detayları:', addressDetails);
    
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=tr&limit=10&addressdetails=1&extratags=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'KoruTakip/1.0', // Nominatim için User-Agent gerekli
      },
    });
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      console.log('🔍 Bulunan sonuç sayısı:', data.length);
      
      // Sonuçları skorla (importance ve eşleşme durumuna göre)
      const scoredResults = data.map(result => {
        let score = parseFloat(result.importance || 0);
        const resultAddress = result.address || {};
        
        // İl eşleşmesi kontrolü
        if (addressDetails.il) {
          const ilLower = addressDetails.il.toLowerCase();
          const state = (resultAddress.state || resultAddress.region || '').toLowerCase();
          if (state.includes(ilLower) || ilLower.includes(state)) {
            score += 0.5;
          } else {
            score -= 0.3; // İl eşleşmezse puan düşür
          }
        }
        
        // İlçe eşleşmesi kontrolü
        if (addressDetails.ilce) {
          const ilceLower = addressDetails.ilce.toLowerCase();
          const county = (resultAddress.county || resultAddress.municipality || '').toLowerCase();
          const city = (resultAddress.city || resultAddress.town || '').toLowerCase();
          if (county.includes(ilceLower) || city.includes(ilceLower) || 
              ilceLower.includes(county) || ilceLower.includes(city)) {
            score += 0.8;
          } else {
            score -= 0.2;
          }
        }
        
        // Mahalle eşleşmesi kontrolü
        if (addressDetails.mahalle) {
          const mahalleLower = addressDetails.mahalle.toLowerCase();
          const neighbourhood = (resultAddress.neighbourhood || resultAddress.suburb || resultAddress.village || '').toLowerCase();
          if (neighbourhood.includes(mahalleLower) || mahalleLower.includes(neighbourhood)) {
            score += 0.6;
          }
        }
        
        // Sokak eşleşmesi kontrolü
        if (addressDetails.sokak) {
          const sokakLower = addressDetails.sokak.toLowerCase();
          const road = (resultAddress.road || '').toLowerCase();
          if (road.includes(sokakLower) || sokakLower.includes(road)) {
            score += 0.7;
          }
        }
        
        return { ...result, _score: score };
      });
      
      // En yüksek skorlu sonucu seç
      scoredResults.sort((a, b) => b._score - a._score);
      const bestResult = scoredResults[0];
      
      console.log('✅ En iyi sonuç:', bestResult.display_name);
      console.log('✅ Skor:', bestResult._score);
      console.log('✅ Koordinatlar:', bestResult.lat, bestResult.lon);
      
      return {
        success: true,
        latitude: parseFloat(bestResult.lat),
        longitude: parseFloat(bestResult.lon),
        address: bestResult.display_name,
        placeId: bestResult.place_id,
        components: bestResult.address,
      };
    } else {
      // Sonuç bulunamazsa, daha genel aramalar dene
      if (searchQueries.length > 1) {
        console.log('⚠️ İlk aramada sonuç bulunamadı, daha genel arama deneniyor...');
        for (let i = 1; i < searchQueries.length; i++) {
          const fallbackUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQueries[i])}&countrycodes=tr&limit=5&addressdetails=1`;
          const fallbackResponse = await fetch(fallbackUrl, {
            headers: {
              'User-Agent': 'KoruTakip/1.0',
            },
          });
          const fallbackData = await fallbackResponse.json();
          
          if (fallbackData && fallbackData.length > 0) {
            const result = fallbackData[0];
            return {
              success: true,
              latitude: parseFloat(result.lat),
              longitude: parseFloat(result.lon),
              address: result.display_name,
              placeId: result.place_id,
              components: result.address,
            };
          }
        }
      }
      
      return {
        success: false,
        error: 'Adres bulunamadı. Lütfen adres bilgilerini kontrol edin.',
      };
    }
  } catch (error) {
    console.error('Adres arama hatası:', error);
    // Hata durumunda fallback kullan
    return await searchAddressFallback(address, addressDetails);
  }
};

// Fallback: API key olmadan basit şehir/ilçe eşleştirmesi
const searchAddressFallback = async (address, addressDetails = {}) => {
  // Türkiye ilçelerinin koordinatları (Konya ilçeleri)
  const konyaDistricts = {
    'akşehir': { latitude: 38.3575, longitude: 31.4164 },
    'meram': { latitude: 37.8746, longitude: 32.4932 },
    'selçuklu': { latitude: 37.8746, longitude: 32.4932 },
    'karatay': { latitude: 37.8746, longitude: 32.4932 },
    'beyşehir': { latitude: 37.6772, longitude: 31.7242 },
    'ereğli': { latitude: 37.5133, longitude: 34.0467 },
    'çumra': { latitude: 37.5736, longitude: 32.7747 },
    'karapınar': { latitude: 37.7167, longitude: 33.5500 },
    'bozkır': { latitude: 37.1833, longitude: 32.2500 },
    'cihanbeyli': { latitude: 38.6667, longitude: 32.9167 },
  };
  
  // Türkiye şehirlerinin koordinatları
  const turkishCities = {
    'konya': { latitude: 37.8746, longitude: 32.4932 },
    'ankara': { latitude: 39.9334, longitude: 32.8597 },
    'istanbul': { latitude: 41.0082, longitude: 28.9784 },
    'izmir': { latitude: 38.4237, longitude: 27.1428 },
    'bursa': { latitude: 40.1826, longitude: 29.0665 },
    'antalya': { latitude: 36.8969, longitude: 30.7133 },
    'adana': { latitude: 37.0000, longitude: 35.3213 },
    'gaziantep': { latitude: 37.0662, longitude: 37.3833 },
    'kayseri': { latitude: 38.7312, longitude: 35.4787 },
    'mersin': { latitude: 36.8000, longitude: 34.6333 },
    'burdur': { latitude: 37.7206, longitude: 30.2906 },
  };
  
  const addressLower = address.toLowerCase();
  
  // Önce ilçe bilgisini kontrol et (eğer varsa)
  if (addressDetails.ilce) {
    const ilceLower = addressDetails.ilce.toLowerCase();
    
    // Konya ilçeleri
    if (addressDetails.il && addressDetails.il.toLowerCase().includes('konya')) {
      for (const [district, coords] of Object.entries(konyaDistricts)) {
        if (ilceLower.includes(district) || district.includes(ilceLower)) {
          return {
            success: true,
            latitude: coords.latitude,
            longitude: coords.longitude,
            address: address,
            note: 'API key olmadığı için yaklaşık konum gösteriliyor. Doğru konum için Google Maps API key ekleyin.',
          };
        }
      }
    }
  }
  
  // Şehir ismini bul
  for (const [city, coords] of Object.entries(turkishCities)) {
    if (addressLower.includes(city)) {
      return {
        success: true,
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: address,
        note: 'API key olmadığı için yaklaşık konum gösteriliyor. Doğru konum için Google Maps API key ekleyin.',
      };
    }
  }
  
  return {
    success: false,
    error: 'Adres bulunamadı. Google Maps API key ekleyerek daha doğru sonuçlar alabilirsiniz.',
  };
};

// Reverse Geocoding - Koordinatlardan adres bulma
export const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    // OpenStreetMap Nominatim API kullan (ücretsiz, API key gerektirmez)
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'KoruTakip/1.0', // Nominatim için User-Agent gerekli
      },
    });
    
    const data = await response.json();
    
    if (data && data.address) {
      // Adres bileşenlerini parse et
      const address = data.address;
      
      // Türkçe adres formatı oluştur
      const addressParts = [];
      if (address.neighbourhood || address.suburb) {
        addressParts.push(address.neighbourhood || address.suburb);
      }
      if (address.road) {
        addressParts.push(address.road);
      }
      if (address.city || address.town || address.municipality) {
        addressParts.push(address.city || address.town || address.municipality);
      }
      if (address.county) {
        addressParts.push(address.county);
      }
      if (address.state || address.region) {
        addressParts.push(address.state || address.region);
      }
      
      const formattedAddress = addressParts.join(', ') || data.display_name;
      
      return {
        success: true,
        address: formattedAddress,
        placeId: data.place_id,
        components: address,
      };
    } else {
      return {
        success: false,
        error: 'Adres bulunamadı',
      };
    }
  } catch (error) {
    console.error('Adres çözümleme hatası:', error);
    return {
      success: false,
      error: error.message || 'Adres çözümlenirken bir hata oluştu',
    };
  }
};

// Alternatif: Expo Location API kullanarak (daha basit, API key gerektirmez)
// Ancak sadece kullanıcının konumunu alır, adres araması yapmaz
export const getCurrentLocation = async () => {
  try {
    // expo-location'ı require ile yükle
    const Location = require('expo-location');
    
    // İzin kontrolü
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        success: false,
        error: 'Konum izni verilmedi',
      };
    }
    
    const location = await Location.getCurrentPositionAsync({});
    return {
      success: true,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Konum alınırken hata:', error);
    return {
      success: false,
      error: error.message || 'Konum alınırken bir hata oluştu',
    };
  }
};

