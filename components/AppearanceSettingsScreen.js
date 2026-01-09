import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  TextInput, 
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const AppearanceSettingsScreen = ({ 
  visible, 
  onClose, 
  currentThreshold, 
  maxSensorDistance,
  onThresholdChange,
  darkMode,
  onDarkModeChange,
  fontSize,
  onFontSizeChange,
  theme
}) => {
  const bgColor = darkMode ? '#1a1a1a' : '#fff';
  const cardBg = darkMode ? '#2a2a2a' : '#F5F5F5';
  const textColor = darkMode ? '#fff' : '#333';
  const borderColor = darkMode ? '#444' : '#eee';
  const inputBg = darkMode ? '#333' : '#F5F5F5';
  const inputText = darkMode ? '#fff' : '#333';
  const [customValue, setCustomValue] = useState('');
  const [inputError, setInputError] = useState('');

  // Önceden tanımlı mesafe değerleri
  const presetDistances = [100, 200, 500, 1000, 1500, 2000];

  useEffect(() => {
    if (visible) {
      setCustomValue('');
      setInputError('');
    }
  }, [visible]);

  const handlePresetPress = (value) => {
    if (value <= maxSensorDistance) {
      onThresholdChange(value);
      onClose();
    }
  };

  const handleCustomSubmit = () => {
    const value = parseInt(customValue);
    
    if (isNaN(value) || value <= 0) {
      setInputError('Lütfen geçerli bir sayı girin');
      return;
    }

    if (value > maxSensorDistance) {
      setInputError(`Maksimum uzaklık ${maxSensorDistance}m'dir`);
      return;
    }

    onThresholdChange(value);
    setCustomValue('');
    setInputError('');
    onClose();
  };

  const handleInputChange = (text) => {
    // Sadece sayı girişine izin ver
    const numericValue = text.replace(/[^0-9]/g, '');
    
    // Maksimum değerden fazla girilmesini engelle
    if (numericValue && parseInt(numericValue) > maxSensorDistance) {
      setCustomValue(maxSensorDistance.toString());
      setInputError(`Maksimum uzaklık ${maxSensorDistance}m'dir. Bu değer otomatik olarak ayarlandı.`);
      return;
    }
    
    setCustomValue(numericValue);
    setInputError('');

    // Gerçek zamanlı kontrol (0'dan küçük olamaz)
    if (numericValue && parseInt(numericValue) <= 0) {
      setInputError('Lütfen 0\'dan büyük bir değer girin');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Pressable style={[styles.container, { backgroundColor: bgColor }]} onPress={(e) => e.stopPropagation()}>
            <View style={[styles.header, { borderBottomColor: borderColor }]}>
              <Text style={[styles.title, { color: textColor }]}>GÖRÜNÜM AYARLARI</Text>
              <Pressable onPress={onClose} style={styles.closeButton}>
                <MaterialCommunityIcons name="close" size={24} color={textColor} />
              </Pressable>
            </View>

            <ScrollView 
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Dark Mode Bölümü */}
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Karanlık Mod</Text>
                <View style={[styles.toggleContainer, { backgroundColor: cardBg }]}>
                  <Text style={[styles.toggleLabel, { color: textColor }]}>Karanlık modu aktif et</Text>
                  <Pressable
                    style={[
                      styles.toggleButton,
                      darkMode && styles.toggleButtonActive
                    ]}
                    onPress={() => onDarkModeChange(!darkMode)}
                  >
                    <View style={[
                      styles.toggleCircle,
                      darkMode && styles.toggleCircleActive
                    ]} />
                  </Pressable>
                </View>
              </View>

              {/* Yazı Büyüklüğü Bölümü */}
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Yazı Büyüklüğü</Text>
                <View style={styles.fontSizeContainer}>
                  <Text style={[styles.fontSizeLabel, { color: darkMode ? '#ccc' : '#666' }]}>Mevcut boyut: {fontSize === 'small' ? 'Küçük' : fontSize === 'medium' ? 'Orta' : 'Büyük'}</Text>
                  <View style={styles.fontSizeButtons}>
                    <Pressable
                      style={[
                        styles.fontSizeButton,
                        { backgroundColor: fontSize === 'small' ? '#333' : cardBg, borderColor: fontSize === 'small' ? '#333' : 'transparent' }
                      ]}
                      onPress={() => onFontSizeChange('small')}
                    >
                      <Text style={[
                        styles.fontSizeButtonText,
                        { color: fontSize === 'small' ? '#fff' : textColor }
                      ]}>Küçük</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.fontSizeButton,
                        { backgroundColor: fontSize === 'medium' ? '#333' : cardBg, borderColor: fontSize === 'medium' ? '#333' : 'transparent' }
                      ]}
                      onPress={() => onFontSizeChange('medium')}
                    >
                      <Text style={[
                        styles.fontSizeButtonText,
                        { color: fontSize === 'medium' ? '#fff' : textColor }
                      ]}>Orta</Text>
                    </Pressable>
                    <Pressable
                      style={[
                        styles.fontSizeButton,
                        { backgroundColor: fontSize === 'large' ? '#333' : cardBg, borderColor: fontSize === 'large' ? '#333' : 'transparent' }
                      ]}
                      onPress={() => onFontSizeChange('large')}
                    >
                      <Text style={[
                        styles.fontSizeButtonText,
                        { color: fontSize === 'large' ? '#fff' : textColor }
                      ]}>Büyük</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* Mesafe Eşik Ayarları Bölümü */}
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: textColor }]}>Mesafe Eşik Ayarları</Text>
                
                {/* Mevcut Değer */}
                <View style={[styles.currentValueContainer, { backgroundColor: cardBg }]}>
                  <Text style={[styles.currentLabel, { color: darkMode ? '#ccc' : '#666' }]}>Mevcut Eşik Değeri:</Text>
                  <Text style={[styles.currentValue, { color: textColor }]}>{currentThreshold}m</Text>
                </View>

                {/* Maksimum Uzaklık Bilgisi */}
                <View style={styles.maxDistanceContainer}>
                  <MaterialCommunityIcons name="information-outline" size={20} color="#666" />
                  <Text style={styles.maxDistanceText}>
                    Sensör maksimum algılama uzaklığı: {maxSensorDistance}m
                  </Text>
                </View>

                {/* Önceden Tanımlı Butonlar */}
                <View style={styles.presetSection}>
                  <Text style={[styles.subsectionTitle, { color: textColor }]}>Hızlı Seçim</Text>
                  <View style={styles.presetButtons}>
                    {presetDistances.map((distance) => {
                      const isDisabled = distance > maxSensorDistance;
                      const isSelected = currentThreshold === distance;
                      
                      return (
                        <Pressable
                          key={distance}
                          style={[
                            styles.presetButton,
                            { backgroundColor: isSelected ? '#333' : cardBg, borderColor: isSelected ? '#333' : 'transparent' },
                            isDisabled && styles.presetButtonDisabled
                          ]}
                          onPress={() => handlePresetPress(distance)}
                          disabled={isDisabled}
                        >
                          <Text style={[
                            styles.presetButtonText,
                            { color: isSelected ? '#fff' : textColor },
                            isDisabled && styles.presetButtonTextDisabled
                          ]}>
                            {distance}m
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Özel Değer Girişi */}
                <View style={styles.customSection}>
                  <Text style={[styles.subsectionTitle, { color: textColor }]}>Özel Değer Girişi</Text>
                  <View style={styles.customInfoBox}>
                    <MaterialCommunityIcons name="information-outline" size={20} color="#1E40AF" />
                    <Text style={styles.customDescription}>
                      Kendi mesafe değerinizi girebilirsiniz. Maksimum değer: {maxSensorDistance}m
                    </Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <View style={[
                      styles.inputWrapper,
                      inputError && styles.inputError,
                      { backgroundColor: inputBg, borderColor: darkMode ? '#555' : '#e0e0e0' }
                    ]}>
                      <TextInput
                        style={[styles.input, { color: inputText }]}
                        placeholder={`Mesafe girin (maks: ${maxSensorDistance}m)`}
                        placeholderTextColor={darkMode ? '#999' : '#999'}
                        value={customValue}
                        onChangeText={handleInputChange}
                        keyboardType="numeric"
                        maxLength={String(maxSensorDistance).length}
                      />
                      <Text style={[styles.inputUnit, { color: darkMode ? '#ccc' : '#666' }]}>m</Text>
                    </View>
                    <Pressable
                      style={[
                        styles.submitButton,
                        (!customValue || parseInt(customValue) <= 0 || parseInt(customValue) > maxSensorDistance) && styles.submitButtonDisabled
                      ]}
                      onPress={handleCustomSubmit}
                      disabled={!customValue || parseInt(customValue) <= 0 || parseInt(customValue) > maxSensorDistance}
                    >
                      <Text style={styles.submitButtonText}>Uygula</Text>
                    </Pressable>
                  </View>
                  {inputError ? (
                    <View style={styles.messageContainer}>
                      <MaterialCommunityIcons name="alert-circle" size={16} color="#EF4444" />
                      <Text style={styles.errorText}>{inputError}</Text>
                    </View>
                  ) : (
                    customValue && parseInt(customValue) > 0 && parseInt(customValue) <= maxSensorDistance && (
                      <View style={styles.messageContainer}>
                        <MaterialCommunityIcons name="check-circle" size={16} color="#10B981" />
                        <Text style={styles.successText}>Geçerli değer: {customValue}m</Text>
                      </View>
                    )
                  )}
                </View>
              </View>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '90%',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    padding: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  currentValueContainer: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentLabel: {
    fontSize: 16,
    color: '#666',
  },
  currentValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  maxDistanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 8,
  },
  maxDistanceText: {
    fontSize: 14,
    color: '#1E40AF',
    flex: 1,
  },
  presetSection: {
    marginBottom: 25,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  presetButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetButton: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetButtonSelected: {
    backgroundColor: '#333',
    borderColor: '#333',
  },
  presetButtonDisabled: {
    backgroundColor: '#F5F5F5',
    opacity: 0.5,
  },
  presetButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  presetButtonTextSelected: {
    color: '#fff',
  },
  presetButtonTextDisabled: {
    color: '#999',
  },
  customSection: {
    marginBottom: 20,
  },
  customInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    gap: 8,
  },
  customDescription: {
    fontSize: 14,
    color: '#1E40AF',
    flex: 1,
    lineHeight: 20,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  inputContainer: {
    gap: 10,
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    paddingRight: 15,
  },
  input: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  inputUnit: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  submitButton: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 5,
  },
  successText: {
    color: '#10B981',
    fontSize: 14,
    marginTop: 5,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 18,
    borderRadius: 12,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  toggleButton: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    padding: 2,
  },
  toggleButtonActive: {
    backgroundColor: '#333',
  },
  toggleCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  toggleCircleActive: {
    alignSelf: 'flex-end',
  },
  fontSizeContainer: {
    marginBottom: 10,
  },
  fontSizeLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  fontSizeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  fontSizeButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  fontSizeButtonSelected: {
    backgroundColor: '#333',
    borderColor: '#333',
  },
  fontSizeButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  fontSizeButtonTextSelected: {
    color: '#fff',
  },
});

export default AppearanceSettingsScreen;

