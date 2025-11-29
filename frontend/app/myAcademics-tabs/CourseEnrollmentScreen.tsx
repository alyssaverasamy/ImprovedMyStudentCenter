import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomBackButton from '@/components/CustomBackButton';
import { colors } from '@/constants/Colors';


export default function CourseEnrollmentScreen() {
  const cards: { title: string; description: string; link: Href; color: string; icon: string }[] = [
    { title: 'Current Enrollments', description: 'View your current classes', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: colors.darkBlue, icon: '📘' },
    { title: 'Add a Class', description: 'Edit and checkout your enrollment cart', link: '/myAcademics-tabs/EnrollmentCartScreen', color: colors.darkGreen, icon: '📋' },
    { title: 'Swap a Class', description: 'Swap one of your classes for a new one', link: '/myAcademics-tabs/SwapClassScreen', color: colors.darkYellow, icon: '📊' },
    { title: 'Swap Class Blocks', description: 'Swap to a different class block', link: '/myAcademics-tabs/SwapClassBlockScreen', color: colors.darkPurple, icon: '📊' },
    { title: 'Drop a Class', description: 'Drop one of your classes ', link: '/myAcademics-tabs/DropClassScreen', color: colors.darkRed, icon: '📜' },
  ];

  return (
    
    <SafeAreaView style={styles.container}>
      <CustomBackButton text="Dashboard" />
        <Text style={styles.header}>Course Enrollment</Text>
        <View style={styles.cardsContainer}>
            {cards.map((card, index) => (
            <Link href={card.link} asChild key={index}>
                <TouchableOpacity style={{ ...styles.card}}>
                <View style={styles.cardContent}>
                    {/* <Text style={styles.icon}>{card.icon}</Text> */}
                    <View style={styles.textContainer}>
                    <Text
                        style={{
                        ...styles.cardTitle,
                        color: card.color
                        }}
                    >
                        {card.title}
                    </Text>
                    <Text
                        style={{
                        ...styles.cardDescription,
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
    textAlign: 'center',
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
    backgroundColor: colors.white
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
    fontSize: 22,
    fontWeight: 'bold',
  },
  cardDescription: {
    marginTop: 6,
    fontSize: 14,
    color: colors.darkGrey
  },
});


  
  
  
  
  
