import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomBackButton from '@/components/CustomBackButton';


export default function CourseEnrollmentScreen() {
  const cards: { title: string; description: string; link: Href; color: string; icon: string }[] = [
    { title: 'Current Enrollments', description: 'View your current classes', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: '#8db0c0ff', icon: '📘' },
    { title: 'Add a Class', description: 'Edit and checkout your enrollment cart', link: '/myAcademics-tabs/EnrollmentCartScreen', color: '#99c1b9', icon: '📋' },
    { title: 'Swap a Class', description: 'Swap one of your classes for a new one', link: '/myAcademics-tabs/SwapClassScreen', color: '#f4a261', icon: '📊' },
    { title: 'Swap Class Blocks', description: 'Swap to a different class block', link: '/myAcademics-tabs/SwapClassBlockScreen', color: '#f2c14e', icon: '📊' },
    { title: 'Drop a Class', description: 'Drop one of your classes ', link: '/myAcademics-tabs/DropClassScreen', color: '#d88c9a', icon: '📜' },
  ];

  return (
    
    <SafeAreaView style={styles.container}>
      <CustomBackButton />
        <Text style={styles.header}>Course Enrollment</Text>
        <View style={styles.cardsContainer}>
            {cards.map((card, index) => (
            <Link href={card.link} asChild key={index}>
                <TouchableOpacity style={{ ...styles.card, backgroundColor: card.color }}>
                <View style={styles.cardContent}>
                    {/* <Text style={styles.icon}>{card.icon}</Text> */}
                    <View style={styles.textContainer}>
                    <Text
                        style={{
                        ...styles.cardTitle,
                        color: card.color === '#fbdb3a' ? '#333' : '#FFF', // Dark text for yellow, white for others
                        }}
                    >
                        {card.title}
                    </Text>
                    <Text
                        style={{
                        ...styles.cardDescription,
                        color: card.color === '#fbdb3a' ? '#555' : '#EEE', // Adjust description text color
                        }}
                    >
                        {card.description}
                    </Text>
                    </View>
                </View>
                </TouchableOpacity>
            </Link>
            ))}
        </View>
    </SafeAreaView>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6ff',
    padding: 16,
    marginHorizontal: 12,
  },
  header: {
    fontSize: 32,
    fontWeight: '500',
    marginBottom: 24,
    color: '#333',
    marginHorizontal: 12,
  },
  cardsContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  card: {
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    paddingVertical: 30,
    paddingHorizontal: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 40,
    marginRight: 16, // Space between the icon and the text
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardDescription: {
    marginTop: 8,
    fontSize: 14,
  },
});


  
  
  
  
  
