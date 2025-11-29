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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#0B335E',
    alignSelf: 'flex-start',
    marginLeft: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});