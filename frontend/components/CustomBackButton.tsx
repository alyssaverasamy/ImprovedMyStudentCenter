import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { BACK_BUTTON_CONFIG } from '../utils/backButtonConfig';

interface CustomBackButtonProps {
  text?: string;
}

export default function CustomBackButton({ text }: CustomBackButtonProps) {
  const currentPath = router.pathname || '';

  let backText = text;
  if (!backText) {
    const screenName = currentPath.split('/').pop() || '';
    backText = BACK_BUTTON_CONFIG[currentPath] ||
               BACK_BUTTON_CONFIG[screenName] ||
               'Dashboard';
  }

  return (
    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
      <Text style={styles.backText}>← {backText}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f3f6ff',
    borderWidth: 1,
    borderColor: '#333',
    alignSelf: 'flex-start',
    marginLeft: 16,
    marginBottom: 8,
  },
  backText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
});