import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, Href } from 'expo-router';
import { Card } from '@/interfaces/Card.interface';
import { useUser } from '@/services/UserContext';
import { useEffect, useState } from 'react';
import Axios from 'axios';
import { api } from '@/constants/apiLinks';
import { parseISO, parse, format, addDays, isAfter } from 'date-fns';
import { colors } from '@/constants/Colors';

export default function DashboardScreen() {
  const { firstName, studentID } = useUser();
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const [nextClass, setNextClass] = useState<any>(null); 
  const dayToIndex = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function getTodayName() {
  return DAYS[new Date().getDay()].toLowerCase();
}

function formatScheduleTime(timeStr: string) {
  const [hour, minute] = timeStr.split(":");
  const date = new Date();
  date.setHours(Number(hour));
  date.setMinutes(Number(minute));
  return date;
}

function getNextUpcomingClass(schedule: any[]): any | null {
  const now = new Date();
  const todayIndex = now.getDay();

  // Convert each class to a full Date object
  const upcomingWithDates = schedule.map(item => {
    const classDayIndex = dayToIndex[item.day.toLowerCase() as keyof typeof dayToIndex];
    let daysUntil = (classDayIndex - todayIndex + 7) % 7;

    // If same day but time already passed, shift to next week
    const classTime = parse(item.start_time, 'HH:mm:ss', new Date());
    const isToday = daysUntil === 0;
    if (isToday && classTime.getHours() < now.getHours()) {
      daysUntil = 7; // skip to next week
    }

    const classDate = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), daysUntil);
    classDate.setHours(classTime.getHours());
    classDate.setMinutes(classTime.getMinutes());

    return {
      ...item,
      datetime: classDate,
    };
  });

  // Sort by exact datetime
  const sorted = upcomingWithDates
    .filter(item => isAfter(item.datetime, now))
    .sort((a, b) => a.datetime.getTime() - b.datetime.getTime());

  return sorted[0] || null;
}

useEffect(() => {
  const fetchSchedule = async () => {
    try {
      const { data } = await Axios.get(`${api}/student/${studentID}/schedule`);
      const scheduleData = data.schedule.schedule;

      const upcoming = getNextUpcomingClass(scheduleData);
      setNextClass(upcoming);
    } catch (err) {
      console.error("Failed to fetch schedule", err);
    }
  };

  fetchSchedule();
}, []);

  // Cards for mySchedule
  const myScheduleCards: Card[] = nextClass
  ? [{
      title: `Upcoming: ${nextClass.course_name}`,
      description: `Time: ${formatScheduleTime(nextClass.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, ${nextClass.day.charAt(0).toUpperCase() + nextClass.day.slice(1)}`,
      link: '/myAcademics-tabs/ClassHistoryScreen',
      color: colors.white,
      icon: require('../../assets/images/upcoming-icon.png')
    }]
  : [{
      title: 'No more classes today',
      description: 'You’re all caught up 🎉',
      link: '/mySchedule',
      color: colors.white,
      icon: require('../../assets/images/upcoming-icon.png')
    }];


  // Functional cards for myAcademics
  const myAcademicsCards: Card[] = [
    { title: 'Course Enrollment', description: 'Manage your course registrations', link: '/myAcademics-tabs/CourseEnrollmentScreen', color: colors.white, icon: '📘' },
    { title: 'Class History', description: 'View past enrolled classes', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📜' },
    { title: 'Program Requirements', description: 'Track your degree progress', link: '/myAcademics-tabs/ProgramRequirementsScreen', color: colors.white, icon: '📊' },
  ];

  // Functional cards for myAnalytics
  const myAnalyticsCards: Card[] = [
    {
      title: 'Class Analytics',
      description: 'View and manage class performance',
      detailedDescription: 'Advanced grade analysis with Sheridan\'s 50/50 rule validation, pass probability calculations, and scenario testing',
      link: '/myAnalytics-tabs/ClassAnalyticsScreen',
      color: colors.white,
      icon: '📋'
    },
    {
      title: 'GPA Tracker',
      description: 'View your GPA trends',
      detailedDescription: 'Track your cumulative GPA over time with detailed term breakdowns and predictive analytics',
      link: '/myAnalytics-tabs/GPATrackerScreen',
      color: colors.white,
      icon: '📈'
    },
    { title: 'coming soon 3', description: 'Track your degree progress', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📊' },
    { title: 'coming soon 4', description: 'View past enrolled classes', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📜' },
  ];

  const myFinancialsCards: Card[] = [
    { title: 'View your Fees', description: 'View your GPA trends', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📈' },
    { title: 'coming soon 2', description: 'coming soon 2', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📋' },
    { title: 'coming soon 3', description: 'coming soon 3', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📊' },
    { title: 'coming soon 4', description: 'coming soon 4', link: '/myAcademics-tabs/ClassHistoryScreen', color: colors.white, icon: '📜' },
  ];

  // Card renderer
  const renderCard = ({ item, section }: { item: Card; section: string }) => {
    // Define circle color based on section
    const circleColor =
      section === 'myAcademics'
        ? colors.red
        : section === 'myAnalytics'
          ? colors.blue
          : colors.yellow; // Default for mySchedule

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
          <Text style={styles.greeting}>Hi, {firstName || 'Student'}!</Text>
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
    backgroundColor: colors.purpleGrey, // Purple backdrop
    padding: 24,
    borderBottomLeftRadius: 44, // Rounded edges
    borderBottomRightRadius: 44,
    paddingBottom: 170,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.darkGrey,
  },
  subHeader: {
    fontSize: 16,
    color: colors.white,
    marginTop: 8,
  },
  seeAllButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f3f6ff',
    borderWidth: 1,
    borderColor: colors.darkGrey,
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 16,
  },
  seeAllText: {
    color: colors.darkGrey,
    fontSize: 14,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#f3f3f3',
  },
  upcomingInfo: {
    fontSize: 14,
    color: colors.white,
    marginTop: 4,
  },
  searchButton: {
    backgroundColor: colors.white,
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
    color: colors.darkGrey,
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
    color: colors.darkGrey,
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