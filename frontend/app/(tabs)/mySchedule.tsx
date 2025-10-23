import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  SafeAreaView,
  Pressable,
  Image,
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";

// -------------------
// Types
// -------------------

interface MeetingTime {
  id: number;
  course_name: string;
  term_name: string;
  start_date: string;
  end_date: string;
  day: string;
  start_time: string;
  end_time: string;
  location: string;
  status: "completed" | "in progress" | "upcoming";
}

interface GroupedData {
  title: string;
  data: (MeetingTime | { isHeader: boolean; title: string })[];
  startDate: string;
}

// -------------------
// Component
// -------------------

export default function MySchedule() {
  const { studentID } = useUser();
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);

  const getCurrentEnrollmentsData = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }

    try {
      const response = await Axios.get(
        `${api}/student/${studentID}/enrollment`
      );

      console.log("Fetched Meeting Times Data:", response.data);

      const section_id = response.data.section_id;
      const class_id = response.data.class_id;

      const meetingData = await getMeetingTimesData(section_id, class_id);
      console.log("Meeting Data:", meetingData);

      // You'll likely want to group this data here too, as you had before.
      // Leaving it out since your pasted version was incomplete there.

    } catch (error) {
      console.error("Error fetching meeting times data:", error);
    }
  };

  const getMeetingTimesData = async (section_id: string, class_id: string) => {
    const response = await Axios.get(
      `${api}/student/${section_id}/schedule/${class_id}`
    );
    return response.data;
  };

  useEffect(() => {
    getCurrentEnrollmentsData();
  }, []);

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
      </Pressable>

      <Text style={styles.title}>My Schedule</Text>
    </SafeAreaView>
  );
}

// -------------------
// Styles
// -------------------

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
  termHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
    paddingHorizontal: 10,
  },
  meetingTimeItem: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  meetingContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
  },
  statusImage: {
    width: 24,
    height: 24,
  },
});


