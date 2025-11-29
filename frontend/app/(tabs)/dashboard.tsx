import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, Href, router } from "expo-router";
import { Card } from "@/interfaces/Card.interface";
import { useUser } from "@/services/UserContext";
import { useEffect, useState } from "react";
import Axios from "axios";
import { api } from "@/constants/apiLinks";
import { parseISO, parse, format, addDays, isAfter } from "date-fns";
import { colors } from "@/constants/Colors";
import { MaterialIcons, FontAwesome, Ionicons } from "@expo/vector-icons";

export default function DashboardScreen() {
  const { firstName, studentID } = useUser();
  const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const [nextClass, setNextClass] = useState<any>(null);
  const [remainingClassesToday, setRemainingClassesToday] = useState<number>(0);
  const scrollY = new Animated.Value(0);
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

  function getNextUpcomingClass(schedule: any[]): { nextClass: any | null, remainingToday: number } {
    const now = new Date();
    const todayIndex = now.getDay();
    const todayName = DAYS[todayIndex].toLowerCase();

    // Get today's classes
    const todaysClasses = schedule.filter(item =>
      item.day.toLowerCase() === todayName
    );

    // Filter classes that haven't started yet today
    const remainingTodaysClasses = todaysClasses.filter(item => {
      const classTime = parse(item.start_time, "HH:mm:ss", new Date());
      return classTime.getHours() > now.getHours() ||
             (classTime.getHours() === now.getHours() && classTime.getMinutes() > now.getMinutes());
    });

    // Convert each class to a full Date object
    const upcomingWithDates = schedule.map((item) => {
      const classDayIndex =
        dayToIndex[item.day.toLowerCase() as keyof typeof dayToIndex];
      let daysUntil = (classDayIndex - todayIndex + 7) % 7;

      // If same day but time already passed, shift to next week
      const classTime = parse(item.start_time, "HH:mm:ss", new Date());
      const isToday = daysUntil === 0;
      if (
        isToday &&
        (classTime.getHours() < now.getHours() ||
          (classTime.getHours() === now.getHours() &&
            classTime.getMinutes() <= now.getMinutes()))
      ) {
        daysUntil = 7; // skip to next week
      }

      const classDate = addDays(
        new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        daysUntil,
      );
      classDate.setHours(classTime.getHours());
      classDate.setMinutes(classTime.getMinutes());

      return {
        ...item,
        datetime: classDate,
      };
    });

    // Sort by exact datetime
    const sorted = upcomingWithDates
      .filter((item) => isAfter(item.datetime, now))
      .sort((a, b) => a.datetime.getTime() - b.datetime.getTime());

    return {
      nextClass: sorted[0] || null,
      remainingToday: remainingTodaysClasses.length
    };
  }

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const { data } = await Axios.get(
          `${api}/student/${studentID}/schedule`,
        );
        const scheduleData = data.schedule.schedule;

        const { nextClass, remainingToday } = getNextUpcomingClass(scheduleData);
        setNextClass(nextClass);
        setRemainingClassesToday(remainingToday);
      } catch (err) {
        console.error("Failed to fetch schedule", err);
      }
    };

    fetchSchedule();
  }, []);

  // Cards for mySchedule
  const myScheduleCards: Card[] = nextClass
    ? [
        {
          title: `Upcoming: ${nextClass.course_name}`,
          description: `Time: ${formatScheduleTime(nextClass.start_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}, ${nextClass.day.charAt(0).toUpperCase() + nextClass.day.slice(1)}`,
          link: "/myAcademics-tabs/ClassHistoryScreen",
          color: colors.white,
          icon: require("../../assets/images/upcoming-icon.png"),
        },
      ]
    : [
        {
          title: "No more classes today",
          description: "You’re all caught up 🎉",
          link: "/mySchedule",
          color: colors.white,
          icon: require("../../assets/images/upcoming-icon.png"),
        },
      ];

  // Functional cards for myAcademics
  const myAcademicsCards: Card[] = [
    {
      title: "Course Enrollment",
      description: "Manage your course registrations",
      link: "/myAcademics-tabs/CourseEnrollmentScreen",
      color: colors.white,
      icon: "school",
    },
    {
      title: "Class History",
      description: "View past enrolled classes",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "history",
    },
    {
      title: "Program Requirements",
      description: "Track your degree progress",
      link: "/myAcademics-tabs/ProgramRequirementsScreen",
      color: colors.white,
      icon: "assignment",
    },
  ];

  // Functional cards for myAnalytics
  const myAnalyticsCards: Card[] = [
    {
      title: "Class Analytics",
      description: "View and manage class performance",
      detailedDescription:
        "Advanced grade analysis with Sheridan's 50/50 rule validation, pass probability calculations, and scenario testing",
      link: "/myAnalytics-tabs/ClassAnalyticsScreen",
      color: colors.white,
      icon: "analytics",
    },
    {
      title: "GPA Tracker",
      description: "View your GPA trends",
      detailedDescription:
        "Track your cumulative GPA over time with detailed term breakdowns and predictive analytics",
      link: "/myAnalytics-tabs/GPATrackerScreen",
      color: colors.white,
      icon: "trending-up",
    },
    {
      title: "coming soon 3",
      description: "Track your degree progress",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "lock",
    },
    {
      title: "coming soon 4",
      description: "View past enrolled classes",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "lock",
    },
  ];

  const myFinancialsCards: Card[] = [
    {
      title: "View your Fees",
      description: "View and manage your tuition fees",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "account-balance-wallet",
    },
    {
      title: "coming soon 2",
      description: "coming soon 2",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "lock",
    },
    {
      title: "coming soon 3",
      description: "coming soon 3",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "lock",
    },
    {
      title: "coming soon 4",
      description: "coming soon 4",
      link: "/myAcademics-tabs/ClassHistoryScreen",
      color: colors.white,
      icon: "lock",
    },
  ];

  // Card renderer
  const renderCard = ({ item, section }: { item: Card; section: string }) => {
    // Define circle color based on section
    const circleColor =
      section === "myAcademics"
        ? colors.red
        : section === "myAnalytics"
          ? colors.blue
          : colors.yellow; // Default for mySchedule

    // Define card height based on section
    const cardHeight =
      section === "mySchedule"
        ? 110
        : section === "myAcademics"
          ? 100
          : section === "myAnalytics"
            ? 160
            : section === "myFinancials"
              ? 110
              : 180;
    const cardWidth =
      section === "mySchedule"
        ? 369
        : section === "myAcademics"
          ? 240
          : section === "myFinancials"
            ? 220
            : 260;

    // Special layout for myAnalytics
    if (section === "myAnalytics") {
      return (
        <Link href={item.link} asChild>
          <TouchableOpacity
            style={{
              ...styles.card,
              backgroundColor: item.color,
              height: cardHeight,
              width: cardWidth,
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            {/* Top section: Icon + Title & Brief Description */}
            <View style={styles.analyticsTopRow}>
              {item.icon && (
                <View
                  style={[styles.iconCircle, { backgroundColor: circleColor }]}
                >
                  <MaterialIcons
                    name={item.icon as any}
                    size={27}
                    color="#FFFFFF"
                  />
                </View>
              )}
              <View style={styles.analyticsTitleSection}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.analyticsBriefDescription}>
                  {item.description}
                </Text>
              </View>
            </View>

            {/* Detailed description below */}
            {item.detailedDescription && (
              <Text style={styles.analyticsDescription}>
                {item.detailedDescription}
              </Text>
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
              <MaterialIcons
                name={item.icon as any}
                size={27}
                color="#FFFFFF"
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

  // Header animation values - matching original auto height
  const HEADER_MAX_HEIGHT = 280; // Original natural height with content
  const HEADER_MIN_HEIGHT = 120; // Collapsed but still functional
  const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE / 2, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  });

  const upcomingHeight = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE / 2, HEADER_SCROLL_DISTANCE],
    outputRange: [120, 60, 0], // Shrink the upcoming widget height
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* Oxford Navy Header with Profile */}
      <Animated.View style={[styles.header, { height: headerHeight }]}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Hi, {firstName || "Student"} 👋</Text>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/ProfileScreen')}
          >
            <Image
              source={require('../../assets/images/bruin.png')}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </View>

        {/* Upcoming Class Widget */}
        <Animated.View style={[styles.upcomingContainer, { opacity: headerOpacity, height: upcomingHeight, overflow: 'hidden' }]}>
          <Text style={styles.upcomingTitle}>Upcoming</Text>
          <Link href="/mySchedule" asChild>
            <TouchableOpacity style={styles.upcomingCard}>
            <View style={styles.upcomingAccent} />
            <View style={styles.upcomingContent}>
              <Text style={styles.upcomingClass}>
                {nextClass ? nextClass.course_name : "No more classes today"}
              </Text>
              {nextClass && (
                <>
                  <Text style={styles.upcomingTime}>
                    {(() => {
                      const now = new Date();
                      const classDate = nextClass.datetime;
                      const isToday = classDate.getDate() === now.getDate() &&
                                    classDate.getMonth() === now.getMonth() &&
                                    classDate.getFullYear() === now.getFullYear();

                      const timeString = `${formatScheduleTime(
                        nextClass.start_time,
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })} - ${nextClass.end_time
                        ? formatScheduleTime(
                            nextClass.end_time,
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "5:00 PM"}`;

                      if (isToday) {
                        return timeString;
                      } else {
                        const dayName = nextClass.day.charAt(0).toUpperCase() + nextClass.day.slice(1);
                        return `${dayName}, ${timeString}`;
                      }
                    })()}
                  </Text>
                  {remainingClassesToday > 1 && (
                    <Text style={styles.upcomingExtra}>
                      {remainingClassesToday - 1} More Event{remainingClassesToday - 1 === 1 ? '' : 's'} today..
                    </Text>
                  )}
                </>
              )}
            </View>
            </TouchableOpacity>
          </Link>
        </Animated.View>
      </Animated.View>

      {/* Main Content Grid */}
      <Animated.ScrollView
        style={styles.mainContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* myAcademics Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>myAcademics</Text>
          <View style={styles.cardGrid}>
            <Link href="/myAcademics-tabs/CourseEnrollmentScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#ACE6EF" }]}
                >
                  <MaterialIcons
                    name="school"
                    size={40}
                    color="#02B3CE"
                                      />
                </View>
                <Text style={styles.cardTitle}>Course Enrollment</Text>
                <Text style={styles.cardSubtitle}>
                  Manage your course registrations
                </Text>
              </TouchableOpacity>
            </Link>
            <Link href="/myAcademics-tabs/ClassHistoryScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#ACE6EF" }]}
                >
                  <MaterialIcons
                    name="history"
                    size={40}
                    color="#02B3CE"
                                      />
                </View>
                <Text style={styles.cardTitle}>Class History</Text>
                <Text style={styles.cardSubtitle}>
                  View past enrolled class history
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
          <Link href="/myAcademics-tabs/ProgramRequirementsScreen" asChild>
            <TouchableOpacity style={styles.functionCardWide}>
              <View
                style={[styles.iconContainer, { backgroundColor: "#ACE6EF" }]}
              >
                <MaterialIcons
                  name="assignment"
                  size={40}
                  color="#02B3CE"
                                  />
              </View>
              <Text style={styles.cardTitle}>Program Requirements</Text>
              <Text style={styles.cardSubtitle}>
                Track your degree progress
              </Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* myAnalytics Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>myAnalytics</Text>
          <View style={styles.cardGrid}>
            <Link href="/myAnalytics-tabs/ClassAnalyticsScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#F4BED9" }]}
                >
                  <MaterialIcons
                    name="analytics"
                    size={40}
                    color="#DA2881"
                                      />
                </View>
                <Text style={styles.cardTitle}>Class Analytics</Text>
                <Text style={styles.cardSubtitle}>
                  View and manage class performance
                </Text>
              </TouchableOpacity>
            </Link>
            <Link href="/myAnalytics-tabs/GPATrackerScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#F4BED9" }]}
                >
                  <MaterialIcons
                    name="trending-up"
                    size={40}
                    color="#DA2881"
                                      />
                </View>
                <Text style={styles.cardTitle}>GPA Tracker</Text>
                <Text style={styles.cardSubtitle}>View your GPA Trends</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>

        {/* myFinancials Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>myFinancials</Text>
          <View style={styles.cardGrid}>
            <Link href="/myAcademics-tabs/ClassHistoryScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#EBF0BC" }]}
                >
                  <MaterialIcons
                    name="account-balance-wallet"
                    size={40}
                    color="#BBCD20"
                                      />
                </View>
                <Text style={styles.cardTitle}>View Your Fees</Text>
                <Text style={styles.cardSubtitle}>
                  View and manage your tuition fees
                </Text>
              </TouchableOpacity>
            </Link>
            <Link href="/myAcademics-tabs/ClassHistoryScreen" asChild>
              <TouchableOpacity style={styles.functionCard}>
                <View
                  style={[styles.iconContainer, { backgroundColor: "#EBF0BC" }]}
                >
                  <MaterialIcons
                    name="history"
                    size={40}
                    color="#BBCD20"
                                      />
                </View>
                <Text style={styles.cardTitle}>Class History</Text>
                <Text style={styles.cardSubtitle}>
                  View past enrolled class history
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
  header: {
    backgroundColor: "#0B335E", // Oxford Navy
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.white,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  profileIcon: {
    fontSize: 24,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  upcomingContainer: {
    marginTop: 0,
  },
  upcomingTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
    marginBottom: 12,
  },
  upcomingCard: {
    backgroundColor: "#0A466F", // Light blue background
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  upcomingAccent: {
    width: 4,
    height: 60,
    backgroundColor: "#02B3CE", // Pacific Blue accent line
    borderRadius: 2,
    marginRight: 16,
  },
  upcomingContent: {
    flex: 1,
  },
  upcomingClass: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.white,
    marginBottom: 4,
  },
  upcomingTime: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.8,
    marginBottom: 2,
  },
  upcomingExtra: {
    fontSize: 12,
    color: colors.white,
    opacity: 0.6,
  },
  mainContent: {
    flex: 1,
    padding: 16,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  cardGrid: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 12,
  },
  functionCard: {
    width: "46.5%",
    height: 166,
    borderRadius: 16,
    padding: 10,
    marginHorizontal: 6,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    width: "100%",
    height: 90,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  functionCardWide: {
    width: "46.5%",
    height: 166,
    borderRadius: 16,
    padding: 10,
    marginHorizontal: 6,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
    textAlign: "left",
    marginBottom: 4,
    lineHeight: 16,
  },
  cardSubtitle: {
    fontSize: 11,
    color: "#000000",
    textAlign: "left",
    opacity: 1,
    lineHeight: 14,
  },
  // Legacy styles kept for compatibility
  scheduleSpacing: {
    marginTop: -130,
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
    backgroundColor: "#f3f6ff",
    borderWidth: 1,
    borderColor: colors.darkGrey,
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginHorizontal: 16,
  },
  seeAllText: {
    color: colors.darkGrey,
    fontSize: 14,
    fontWeight: "600",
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
    flexDirection: "row",
    paddingHorizontal: 8,
    marginBottom: 12,
    marginTop: 8,
  },
  searchIcon: {
    fontSize: 18,
  },
  sectionHeader: {
    fontSize: 24,
    fontWeight: "600",
    color: colors.darkGrey,
  },
  cardContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 40,
    marginBottom: 16,
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    height: 100,
    backgroundColor: "#ddd",
    marginVertical: 12,
    borderRadius: 8,
  },
  placeholderText: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#555",
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  iconImage: {
    width: 27,
    height: 27,
  },
  card: {
    width: 220,
    padding: 16,
    borderRadius: 24,
    marginHorizontal: 8,
    elevation: 5,
    flexDirection: "row",
    alignItems: "center",
  },
  cardTextContainer: {
    flex: 1,
    marginLeft: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: "#666666",
    marginTop: 4,
    lineHeight: 16,
  },
  analyticsTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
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
    color: "#666666",
    lineHeight: 16,
    paddingLeft: 0,
  },
});
