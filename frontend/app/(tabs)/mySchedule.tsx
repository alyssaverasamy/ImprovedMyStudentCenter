import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Pressable,
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";

interface Schedule {
  day: string;
  start_time: string;
  end_time: string;
  course_id: string;
  course_name: string;
}
// Time slots and days for calendar view
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
];

export default function MySchedule() {
  const { studentID } = useUser();
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [view, setView] = useState("calendar");

  const getSchedule = async () => {
    try {
      const response = await Axios.get(`${api}/student/${studentID}/schedule`);
      const scheduleData = response.data.schedule.schedule;

      if (Array.isArray(scheduleData)) {
        setSchedule(scheduleData);
      } else {
        console.error("Invalid schedule format", scheduleData);
      }
    } catch (error) {
      console.error("Error fetching schedule", error);
    }
  };

  useEffect(() => {
    getSchedule();
  }, [studentID]);

  const renderScheduleBlocks = () => {
    return schedule.map((item, index) => {
      const dayIndex = DAYS.indexOf(item.day);
      const startTimeIndex = TIME_SLOTS.indexOf(item.start_time.slice(0, 5));
      const endTimeIndex = TIME_SLOTS.indexOf(item.end_time.slice(0, 5));
      const duration = endTimeIndex - startTimeIndex;

      if (dayIndex !== -1 && startTimeIndex !== -1 && endTimeIndex !== -1) {
        return (
          <View
            key={index}
            style={[
              styles.scheduleBlock,
              {
                top: dayIndex * 80 + 50,
                left: startTimeIndex * 70 + 120,
                width: duration * 70,
              },
            ]}
          >
            <Text style={styles.blockText}>{item.course_name}</Text>
            <Text style={styles.blockText}>{item.course_id}</Text>
            <Text style={styles.blockText}>{item.start_time} - {item.end_time}</Text>
          </View>
        );
      }
      return null;
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />

      <Text style={styles.title}>mySchedule</Text>

      <View style={styles.toggleContainer}>
        <Pressable
          onPress={() => setView("calendar")}
          style={[styles.toggleOption, view === "calendar" && styles.selected]}
        >
          <Text style={[view === "calendar" && styles.selectedText]}>Calendar View</Text>
        </Pressable>
        <Pressable
          onPress={() => setView("list")}
          style={[styles.toggleOption, view === "list" && styles.selected]}
        >
          <Text style={[view === "list" && styles.selectedText]}>List View</Text>
        </Pressable>
      </View>

      {view === "calendar" && (
        <ScrollView horizontal style={styles.calendarContainer}>
          <View style={styles.calendarGrid}>
            {DAYS.map((day, index) => (
              <View
                key={index}
                style={[styles.dayRow, { top: index * 80 + 50 }]}
              >
                <Text style={styles.dayLabel}>{day}</Text>
              </View>
            ))}
            {TIME_SLOTS.map((time, index) => (
              <View
                key={index}
                style={[styles.timeColumn, { left: index * 70 + 120 }]}
              >
                <Text style={styles.timeLabel}>{time}</Text>
              </View>
            ))}
            {renderScheduleBlocks()}
          </View>
        </ScrollView>
      )}

{view === "list" && (
  <ScrollView style={styles.listContainer}>
    {([...schedule]
      .sort((a, b) => {
        const dayIndexA = DAYS.indexOf(a.day);
        const dayIndexB = DAYS.indexOf(b.day);

        if (dayIndexA !== dayIndexB) {
          return dayIndexA - dayIndexB;
        }

        return a.start_time.localeCompare(b.start_time);
      })
    ).map((item, index) => (
      <Pressable
        key={index}
        style={styles.listItem}
        onPress={() => {
          // Optional: Add navigation or action here
        }}
      >
        <View style={styles.courseDetails}>
          <Text style={styles.courseName}>{item.course_name}</Text>
          <Text style={styles.courseInfo}>{item.course_id}</Text>
          <Text style={styles.courseTime}>
            {item.day.charAt(0).toUpperCase() + item.day.slice(1)} |{" "}
            {item.start_time} - {item.end_time}
          </Text>
        </View>
      </Pressable>
    ))}
  </ScrollView>
)}



      <View style={styles.exportContainer}>
        <Text style={styles.exportText}>Export Schedule</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#f9f9f9",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  chevron: {
    fontSize: 20,
    color: "#007AFF",
    marginRight: 5,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  toggleOption: {
    fontSize: 16,
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  selected: {
    backgroundColor: "#007AFF",
  },
  selectedText: {
    color: "#fff",
  },
  calendarContainer: {
    position: "relative",
    height: Dimensions.get("window").height * 0.7,
  },
  calendarGrid: {
    position: "relative",
    width: TIME_SLOTS.length * 70 + 120,
    height: DAYS.length * 80 + 50,
  },
  timeColumn: {
    position: "absolute",
    width: 70,
    justifyContent: "center",
  },
  timeLabel: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 10,
  },
  dayRow: {
    position: "absolute",
    left: 0,
    flexDirection: "row",
    alignItems: "center",
    height: 80,
  },
  dayLabel: {
    fontSize: 14,
    textAlign: "left",
    width: 100,
    marginLeft: 10,
  },
  scheduleBlock: {
    position: "absolute",
    height: 60,
    borderRadius: 5,
    backgroundColor: "rgba(0, 122, 255, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 5,
  },
  blockText: {
    color: "#fff",
    fontSize: 12,
    textAlign: "center",
  },
  listContainer: {
    flex: 1,
    marginTop: 20,
  },
  listItem: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  courseName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  courseInfo: {
    fontSize: 14,
    color: "#555",
    marginVertical: 5,
  },
  exportContainer: {
    marginTop: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  exportText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  exportSubText: {
    fontSize: 14,
    color: "#777",
  },
  courseDetails: {
    flex: 1,
  },
  courseTime: {
    fontSize: 12,
    color: "#777",
    fontStyle: "italic",
  },
  rightArrowContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 10,
  },
  arrow: {
    fontSize: 20,
    color: "#007AFF", // Arrow color to match theme
  },
});
