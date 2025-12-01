import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomBackButton from '@/components/CustomBackButton';
import { colors } from '@/constants/Colors';
import { FontAwesome } from '@expo/vector-icons';


export default function CourseEnrollmentScreen() {
  const cards: { title: string; description: string; link: Href; color: string; icon: string }[] = [
    { title: 'Current Enrollments', description: 'View your current classes', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: colors.darkBlue, icon: 'calendar' },
    { title: 'Add a Class', description: 'Edit and checkout your enrollment cart', link: '/myAcademics-tabs/EnrollmentCartScreen', color: colors.darkGreen, icon: 'shopping-cart' },
    { title: 'Swap a Class', description: 'Swap one of your classes for a new one', link: '/myAcademics-tabs/SwapClassScreen', color: colors.darkYellow, icon: 'refresh' },
    { title: 'Swap Class Blocks', description: 'Swap to a different class block', link: '/myAcademics-tabs/SwapClassBlockScreen', color: colors.darkPurple, icon: 'random' },
    { title: 'Drop a Class', description: 'Drop one of your classes ', link: '/myAcademics-tabs/DropClassScreen', color: colors.darkRed, icon: 'trash' },
  ];

  return (
    
    <SafeAreaView style={styles.container}>
      <CustomBackButton/>
        <Text style={styles.title}>Course Enrollment</Text>
        <View style={styles.cardsContainer}>
            {cards.map((card, index) => (
            <Link href={card.link} asChild key={index}>
                <TouchableOpacity style={{ ...styles.card}}>
                <View style={styles.cardContent}>
                  <View style={styles.iconBackground}>
                    <FontAwesome name={
                      card.icon == 'calendar' ? 'calendar'
                      : card.icon == 'shopping-cart' ? 'shopping-cart'
                      : card.icon == 'refresh' ? 'refresh'
                      : card.icon == 'random' ? 'random'
                      : card.icon == 'trash' ? 'trash'
                      : undefined
                      } style={styles.icon} size={25} /></View>
                    <View style={styles.textContainer}>
                    <Text
                        style={{
                        ...styles.cardTitle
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
  iconBackground: {
    marginRight: 15,
    backgroundColor: colors.sheridanBlueLight,
    padding: 15,
    borderRadius: 10,

  },
  icon: {
    color: colors.sheridanBlue,
  },
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
  },
  cardsContainer: {
    flex: 1,
    marginHorizontal: 10,
  },
  card: {
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: colors.sheridanNavyLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    padding: 20,
    backgroundColor: colors.white
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.sheridanNavy,
  },
  cardDescription: {
    marginTop: 3,
    fontSize: 15,
    fontWeight: '400',
    color: colors.darkGrey
  },
});


  
  
  
  
  
