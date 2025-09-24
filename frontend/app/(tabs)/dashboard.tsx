import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, Href } from 'expo-router';
import { Card } from '@/interfaces/Card.interface';

export default function DashboardScreen() {

  // Cards for mySchedule
  const myScheduleCards: Card[] = [
    { title: 'Upcoming: Math 101', description: 'Time: 10:30 AM, 24 Apr', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: require('../../assets/images/upcoming-icon.png') },
  ];

  // Functional cards for myAcademics
  const myAcademicsCards: Card[] = [
    { title: 'Course Enrollment', description: 'Manage your course registrations', link: '/myAcademics-tabs/EnrollmentCartScreen', color: '#ffffff', icon: '📘' },
    { title: 'Class History', description: 'View past enrolled classes', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📜' },
    { title: 'Intent to Register', description: 'Plan your upcoming term', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📋' },
    { title: 'Program Requirements', description: 'Track your degree progress', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📊' },
    
  ];

  // Functional cards for myAnalytics
  const myAnalyticsCards: Card[] = [
    {
      title: 'Class Analytics',
      description: 'View and manage class performance',
      detailedDescription: 'Advanced grade analysis with Sheridan\'s 50/50 rule validation, pass probability calculations, and scenario testing',
      link: '/myAnalytics-tabs/ClassAnalyticsScreen',
      color: '#ffffff',
      icon: '📋'
    },
    {
      title: 'GPA Tracker',
      description: 'View your GPA trends',
      detailedDescription: 'Track your cumulative GPA over time with detailed term breakdowns and predictive analytics',
      link: '/myAnalytics-tabs/GPATrackerScreen',
      color: '#ffffff',
      icon: '📈'
    },
    { title: 'coming soon 3', description: 'Track your degree progress', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📊' },
    { title: 'coming soon 4', description: 'View past enrolled classes', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📜' },
  ];

  const myFinancialsCards: Card[] = [
    { title: 'View your Fees', description: 'View your GPA trends', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📈' },
    { title: 'coming soon 2', description: 'coming soon 2', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📋' },
    { title: 'coming soon 3', description: 'coming soon 3', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📊' },
    { title: 'coming soon 4', description: 'coming soon 4', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#ffffff', icon: '📜' },
  ];

  // Card renderer
  const renderCard = ({ item, section }: { item: Card; section: string }) => {
    // Define circle color based on section
    const circleColor =
      section === 'myAcademics'
        ? '#DEABAB'
        : section === 'myAnalytics'
          ? '#87CBEA'
          : '#E8CC96'; // Default for mySchedule

    // Define card height based on section
    const cardHeight =
      section === 'mySchedule' ? 110 : section === 'myAcademics' ? 100 : section === 'myAnalytics' ? 160 : section === 'myFinancials' ? 110 : 180;
    const cardWidth =
      section === 'mySchedule' ? 369 : section === 'myAcademics' ? 240 : section === 'myFinancials' ? 220 : 260;

    // Special layout for myAnalytics
    if (section === 'myAnalytics') {
      return (
        <Link href={item.link} asChild>
          <TouchableOpacity
            style={{
              ...styles.card,
              backgroundColor: item.color,
              height: cardHeight,
              width: cardWidth,
              flexDirection: 'column',
              alignItems: 'flex-start',
            }}
          >
            {/* Top section: Icon + Title & Brief Description */}
            <View style={styles.analyticsTopRow}>
              {item.icon && (
                <View style={[styles.iconCircle, { backgroundColor: circleColor }]}>
                  <Image
                    source={item.icon}
                    style={styles.iconImage}
                    resizeMode="contain"
                  />
                </View>
              )}
              <View style={styles.analyticsTitleSection}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.analyticsBriefDescription}>{item.description}</Text>
              </View>
            </View>

            {/* Detailed description below */}
            {item.detailedDescription && (
              <Text style={styles.analyticsDescription}>{item.detailedDescription}</Text>
            )}
          </TouchableOpacity>
        </Link>
      );
    }

    // Default layout for other sections
    return (
      <Link href={item.link} asChild>
        <TouchableOpacity
          style={{
            ...styles.card,
            backgroundColor: item.color,
            height: cardHeight,
            width: cardWidth,
          }}
        >
          {item.icon && (
            <View style={[styles.iconCircle, { backgroundColor: circleColor }]}>
              <Image
                source={item.icon}
                style={styles.iconImage}
                resizeMode="contain"
              />
            </View>
          )}
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDescription}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      </Link>
    );
  };


  return (
    <View style={styles.container}>
      <View>

        {/* The purple backdrop section thing*/}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi, Student!</Text>
        </View>

        {/* My Schedule Section */}
        <View style={[styles.sectionHeaderContainer, styles.scheduleSpacing]}>
          <Text style={styles.sectionHeader}>mySchedule</Text>
          <Link href="/mySchedule" asChild>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>View Weekly</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <FlatList
          data={myScheduleCards}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => renderCard({ item, section: 'mySchedule' })}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
        />

        {/* My Academics Section */}
        <View style={styles.sectionHeaderContainer}>
          <Text style={styles.sectionHeader}>myAcademics</Text>
          <Link href="/myAcademics" asChild>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <FlatList
          data={myAcademicsCards}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => renderCard({ item, section: 'myAcademics' })}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
        />

        {/* My Analytics Section */}
        <View style={styles.sectionHeaderContainer}>
          <Text style={styles.sectionHeader}>myAnalytics</Text>
          <Link href="/myAnalytics" asChild>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <FlatList
          data={myAnalyticsCards}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => renderCard({ item, section: 'myAnalytics' })}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
        />

        {/* My Financials Section */}
        <View style={styles.sectionHeaderContainer}>
          <Text style={styles.sectionHeader}>myFinancials</Text>
          <Link href="/myAnalytics" asChild>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </Link>
        </View>
        <FlatList
          data={myFinancialsCards}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => renderCard({ item, section: 'myFinancials' })}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
        />

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scheduleSpacing: {
    marginTop: -130,
  },
  header: {
    backgroundColor: '#CCD1DD', // Purple backdrop
    padding: 24,
    borderBottomLeftRadius: 44, // Rounded edges
    borderBottomRightRadius: 44,
    paddingBottom: 170,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  subHeader: {
    fontSize: 16,
    color: '#fff',
    marginTop: 8,
  },
  seeAllButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f3f6ff',
    borderWidth: 1,
    borderColor: '#333',
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 16,
  },
  seeAllText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#f3f3f3',
  },
  upcomingInfo: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  searchButton: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 20,
  },
  carousel: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    marginBottom: 12, // Added spacing between carousels
    marginTop: 8,
  },
  searchIcon: {
    fontSize: 18,
  },
  sectionHeader: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 40,
    marginBottom: 16,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    backgroundColor: '#ddd',
    marginVertical: 12,
    borderRadius: 8,
  },
  placeholderText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#555',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25, // Makes the background circular
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12, // Reduced spacing between icon and text
  },
  iconImage: {
    width: 27, // Shrink the icon size
    height: 27,
  },
  card: {
    width: 220,
    padding: 16,
    borderRadius: 24, // Reduced corner radius
    marginHorizontal: 8,
    elevation: 5,
    flexDirection: 'row', // Align icon and text horizontally
    alignItems: 'center', // Center items vertically
  },
  cardTextContainer: {
    flex: 1, // Allow text container to take up remaining space
    marginLeft: 4, // Small gap between icon and text
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    lineHeight: 20,
  },
  cardDescription: {
    fontSize: 12,
    color: '#666666', // Grayed out text
    marginTop: 4,
    lineHeight: 16,
  },
  analyticsTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  analyticsTitleSection: {
    flex: 1,
    marginLeft: 4,
  },
  analyticsBriefDescription: {
    fontSize: 14,
    color: '#333333',
    lineHeight: 18,
    marginTop: 2,
    paddingLeft: 0,
  },
  analyticsDescription: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 16,
    paddingLeft: 0, // Start from left edge
  },
});