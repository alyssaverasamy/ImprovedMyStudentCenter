import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  FlatList,
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";

interface Schedule {
  day: string;
  start_time: string;
  end_time: string;
  section_id: string;
  class_id: string;
  course_id: string;
  course_name: string;
}

export default function MySchedule() {
  const { studentID } = useUser();
  
  // State to hold schedule data
  const [schedule, setSchedule] = useState<Schedule[]>([]);

  // Function to fetch schedule data
  const getSchedule = async () => {
    try {
      const response = await Axios.get(`${api}/student/${studentID}/schedule`);

      console.log("Response Data:", response.data);

      const scheduleData = response.data.schedule.schedule;

      // Ensure scheduleData is an array
      if (Array.isArray(scheduleData)) {
        // Sort schedule by day and start_time
        const sortedSchedule = scheduleData.sort((a, b) => {
          // Combine day and start_time to create a Date object for sorting
          const dateA = new Date(`${a.day} ${a.start_time}`);
          const dateB = new Date(`${b.day} ${b.start_time}`);
          return dateA.getTime() - dateB.getTime();
        });

        setSchedule(sortedSchedule); // Set sorted schedule data in state
      } else {
        console.error("Invalid data format", scheduleData);
      }
    } catch (error) {
      console.error("Error fetching schedule data:", error);
    }
  };

  useEffect(() => {
    getSchedule();
  }, [studentID]);

  // Function to render each class item in the FlatList
  const renderClassItem = ({ item }: { item: Schedule }) => {
    return (
      <View style={styles.classItem}>
        <Text style={styles.courseName}>{item.course_name}</Text>
        <Text style={styles.courseInfo}>
          {item.course_id} - {item.class_id}
        </Text>
        <Text style={styles.scheduleTime}>
          {item.day.charAt(0).toUpperCase() + item.day.slice(1)}:{" "}
          {item.start_time} - {item.end_time}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Back Button */}
      <Pressable
        style={styles.backButton}
        onPress={() => {
          router.back();
          console.log("Back button pressed");
        }}
      >
        <Text style={styles.chevron}>{"<"}</Text>
        <Text style={styles.backText}>Back</Text>
        <Text style={styles.title}>MySchedule</Text>
      </Pressable>

      {/* Render schedule using FlatList */}
      <FlatList
        data={schedule}
        renderItem={renderClassItem}
        keyExtractor={(item, index) => item.day + index}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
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
    marginBottom: 20,
    textAlign: "center",
  },
  classItem: {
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
  scheduleTime: {
    fontSize: 16,
    color: "#777",
  },
});

