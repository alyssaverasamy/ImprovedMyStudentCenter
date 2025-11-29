import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router, usePathname } from 'expo-router';
import { BACK_BUTTON_CONFIG } from '../utils/backButtonConfig';
import { FontAwesome } from '@expo/vector-icons';

interface CustomBackButtonProps {
  text?: string;
}

export default function CustomBackButton({ text }: CustomBackButtonProps) {
  const currentPath = usePathname() || '';

  let backText = text;
  if (!backText) {
    const screenName = currentPath.split('/').pop() || '';
    backText = BACK_BUTTON_CONFIG[currentPath] ||
               BACK_BUTTON_CONFIG[screenName] ||
               'Back';
  }

  return (
    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
     <FontAwesome name="arrow-left" size={10} color={'#fff'} style={{marginRight: 5}}/><Text style={styles.backText}>{backText}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#0B335E',
    alignSelf: 'flex-start',
    marginLeft: 10,
    marginTop: 5,
    //marginBottom: 8,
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