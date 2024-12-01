import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MyAcademicsScreen() {
  const cards: { title: string; description: string; link: Href; color: string; icon: string }[] = [
    { title: 'Course Enrollment', description: 'Manage your course registrations', link: '/myAcademics-tabs/CourseEnrollmentScreen', color: '#0068ff', icon: '📘' },
    { title: 'Intent to Register', description: 'Plan your upcoming term', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#d075ff', icon: '📋' },
    { title: 'Program Requirements', description: 'Track your degree progress', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#fbdb3a', icon: '📊' },
    { title: 'Class History', description: 'View past enrolled classes', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ec7070', icon: '📜' },
    { title: 'GPA Tracker', description: 'View your GPA trends', link: '/myAcademics-tabs/GPATrackerScreen', color: '#ec7010', icon: '📈' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>myAcademics</Text>
      <View style={styles.cardsContainer}>
        {cards.map((card, index) => (
          <Link href={card.link} asChild key={index}>
            <TouchableOpacity style={{ ...styles.card, backgroundColor: card.color }}>
              <View style={styles.cardContent}>
                <Text style={styles.icon}>{card.icon}</Text>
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
    marginRight: 16,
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
