import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FEEDBACK_STORAGE_KEY = '@threatFeedback';

const AlarmFeedbackScreen = ({ visible, onClose, darkMode = false }) => {
  const [rating, setRating] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const theme = {
    background: darkMode ? '#1a1a1a' : '#F5F5F5',
    card: darkMode ? '#2a2a2a' : '#FFFFFF',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#CCCCCC' : '#666666',
    border: darkMode ? '#444444' : '#E0E0E0',
    primary: '#1E40AF',
  };

  const handleFeedbackSubmit = async () => {
    if (rating === 0) {
      return;
    }

    try {
      const feedback = {
        rating: rating,
        timestamp: new Date().toISOString(),
        type: 'general', // Genel geri bildirim
      };

      const existing = await AsyncStorage.getItem(FEEDBACK_STORAGE_KEY);
      const feedbacks = existing ? JSON.parse(existing) : [];
      feedbacks.push(feedback);
      await AsyncStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbacks));

      setFeedbackSubmitted(true);
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      console.error('Geri bildirim kaydedilirken hata:', error);
    }
  };

  const handleClose = () => {
    setFeedbackSubmitted(false);
    setRating(0);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Pressable
          style={[styles.modal, { backgroundColor: theme.card }]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Kapat Butonu */}
          <Pressable style={styles.closeButton} onPress={handleClose}>
            <MaterialCommunityIcons name="close" size={24} color={theme.text} />
          </Pressable>

          {feedbackSubmitted ? (
            <View style={styles.successContainer}>
              <MaterialCommunityIcons name="check-circle" size={64} color="#10B981" />
              <Text style={[styles.successText, { color: theme.text }]}>
                Geri bildiriminiz için teşekkürler!
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>
                  Alarm Doğruluğunu Değerlendirin
                </Text>
                <Text style={[styles.description, { color: theme.textSecondary }]}>
                  Alarmların doğruluğunu 1-5 yıldız arasında değerlendirin
                </Text>
              </View>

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
                      color={star <= rating ? '#FBBF24' : theme.border}
                    />
                  </Pressable>
                ))}
              </View>

              {rating > 0 && (
                <Text style={[styles.ratingText, { color: theme.text }]}>
                  {rating} yıldız seçtiniz
                </Text>
              )}

              <Pressable
                style={[
                  styles.submitButton,
                  {
                    backgroundColor: rating > 0 ? theme.primary : theme.border,
                    opacity: rating > 0 ? 1 : 0.5,
                  },
                ]}
                onPress={handleFeedbackSubmit}
                disabled={rating === 0}
              >
                <Text style={styles.submitButtonText}>Gönder</Text>
              </Pressable>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    width: '85%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    maxWidth: 400,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 5,
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  starButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
  },
  submitButton: {
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 150,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
});

export default AlarmFeedbackScreen;

