import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, Modal } from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';

const { height } = Dimensions.get('window');

const FEEDBACK_STORAGE_KEY = '@threatFeedback';

const ThreatBottomSheet = ({ selectedThreat, onClose, darkMode = false }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  if (!selectedThreat) {
    return null;
  }

  const handleShowOnMap = () => {
    // Haritada göster işlemi
    onClose();
  };

  const handleFeedbackSubmit = async () => {
    if (rating === 0) {
      return;
    }

    try {
      const feedback = {
        threatId: selectedThreat.id,
        rating: rating,
        timestamp: new Date().toISOString(),
      };

      const existing = await AsyncStorage.getItem(FEEDBACK_STORAGE_KEY);
      const feedbacks = existing ? JSON.parse(existing) : [];
      feedbacks.push(feedback);
      await AsyncStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbacks));

      setFeedbackSubmitted(true);
      setTimeout(() => {
        setShowFeedback(false);
        setRating(0);
        setFeedbackSubmitted(false);
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Geri bildirim kaydedilirken hata:', error);
    }
  };

  const handleCloseFeedback = () => {
    setShowFeedback(false);
    setRating(0);
  };

  return (
    <>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.sheetArea}>
          <Pressable
            style={[styles.bottomSheet, darkMode && { backgroundColor: '#2a2a2a' }]}
            onPress={() => {}}
          >
            {/* Kapat Butonu */}
            <Pressable style={styles.closeButton} onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color={darkMode ? '#fff' : '#333'} />
            </Pressable>

            <View style={styles.icon}>
              <MaterialCommunityIcons name="alert-circle-outline" size={40} color="#fff" />
            </View>

            <View style={styles.row}>
              <Text style={[styles.title, darkMode && { color: '#fff' }]}>
                {selectedThreat.title}
              </Text>

              <View style={styles.severityBadge}>
                <Text style={styles.severityText}>{selectedThreat.severity}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={[styles.info, darkMode && { color: '#ccc' }]}>
                Uzaklık: {selectedThreat.distance} metre{' '}
              </Text>
              <Text style={[styles.info, darkMode && { color: '#ccc' }]}>
                {selectedThreat.time}
              </Text>
            </View>

            <Text style={[styles.description, darkMode && { color: '#ddd' }]}>
              {selectedThreat.description}
            </Text>

            <Pressable style={styles.button} onPress={handleShowOnMap}>
              <Text style={styles.buttonText}>Haritada Gör</Text>
            </Pressable>

            {/* Alarm Doğruluğu Geri Bildirimi */}
            <View style={styles.feedbackSection}>
              <Text style={[styles.feedbackSectionTitle, darkMode && { color: '#fff' }]}>
                Alarm Doğruluğu
              </Text>
              <Pressable
                style={[
                  styles.feedbackButton,
                  {
                    backgroundColor: darkMode ? '#333' : '#F5F5F5',
                    borderColor: darkMode ? '#555' : '#ddd',
                  },
                ]}
                onPress={() => setShowFeedback(true)}
              >
                <MaterialCommunityIcons
                  name="star-outline"
                  size={20}
                  color={darkMode ? '#FBBF24' : '#F59E0B'}
                />
                <Text style={[styles.feedbackButtonText, darkMode && { color: '#fff' }]}>
                  Alarm Doğruluğunu Değerlendir (1-5 Yıldız)
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </View>
      </Pressable>

      {/* Geri Bildirim Modal */}
      <Modal
        visible={showFeedback}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseFeedback}
      >
        <Pressable style={styles.feedbackOverlay} onPress={handleCloseFeedback}>
          <Pressable
            style={[
              styles.feedbackModal,
              { backgroundColor: darkMode ? '#2a2a2a' : '#FFFFFF' },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Kapat Butonu */}
            <Pressable style={styles.feedbackCloseButton} onPress={handleCloseFeedback}>
              <MaterialCommunityIcons name="close" size={24} color={darkMode ? '#fff' : '#333'} />
            </Pressable>

            {feedbackSubmitted ? (
              <View style={styles.feedbackSuccess}>
                <MaterialCommunityIcons name="check-circle" size={48} color="#10B981" />
                <Text style={[styles.feedbackSuccessText, darkMode && { color: '#fff' }]}>
                  Geri bildiriminiz için teşekkürler!
                </Text>
              </View>
            ) : (
              <>
                <Text style={[styles.feedbackTitle, darkMode && { color: '#fff' }]}>
                  Alarm Doğruluğunu Değerlendirin
                </Text>
                <Text style={[styles.feedbackDescription, darkMode && { color: '#ccc' }]}>
                  Bu alarmın doğruluğunu 1-5 yıldız arasında değerlendirin
                </Text>

                {/* Yıldızlar */}
                <View style={styles.starsContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable
                      key={star}
                      onPress={() => setRating(star)}
                      style={styles.starButton}
                    >
                      <MaterialCommunityIcons
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={40}
                        color={star <= rating ? '#FBBF24' : darkMode ? '#666' : '#ddd'}
                      />
                    </Pressable>
                  ))}
                </View>

                {rating > 0 && (
                  <Text style={[styles.ratingText, darkMode && { color: '#fff' }]}>
                    {rating} yıldız seçtiniz
                  </Text>
                )}

                <Pressable
                  style={[
                    styles.submitFeedbackButton,
                    {
                      backgroundColor: rating > 0 ? '#1E40AF' : '#ccc',
                      opacity: rating > 0 ? 1 : 0.5,
                    },
                  ]}
                  onPress={handleFeedbackSubmit}
                  disabled={rating === 0}
                >
                  <Text style={styles.submitFeedbackButtonText}>Gönder</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheetArea: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 100,
  },
  bottomSheet: {
    position: 'relative',
    width: '95%',
    alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: '#fff',
    padding: 15,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,
    zIndex: 10,
  },
  icon: {
    top: -40,
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: -15,
    flex: 1,
  },
  severityBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginLeft: 10,
  },
  severityText: {
    color: '#B91C1C',
    fontWeight: '600',
    fontSize: 20,
  },
  info: {
    fontSize: 18,
    color: '#333',
  },
  description: {
    fontSize: 20,
    color: '#303030ff',
    textAlign: 'center',
    margin: 12,
  },
  button: {
    width: '100%',
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  feedbackSection: {
    width: '100%',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  feedbackSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  feedbackButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 10,
  },
  feedbackButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  feedbackOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackModal: {
    width: '85%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  feedbackCloseButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,
  },
  feedbackTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  feedbackDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
  },
  submitFeedbackButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 120,
  },
  submitFeedbackButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  feedbackSuccess: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  feedbackSuccessText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
});

export default ThreatBottomSheet;
