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

// Define the type for meeting times data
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

export default function MySchedule() {
  // Get studentID from context
  const { studentID } = useUser();

  // State to hold grouped meeting times data
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);

  // Fetch meeting times data from the backend API
  const getMeetingTimes = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    try {
      // to connect with schedule, ID connects to student enrollments that pulls section and class id for student, then uses those to confirm meeting times
      const response = await Axios.get(`${api}/student/${studentID}/student_enrollment`);

      console.log("Fetched Meeting Times Data:", response.data);

      // Extract the actual data array from the response
      const grouped = groupMeetingTimesByTerm(response.data.data);
      setGroupedData(grouped);
    } catch (error) {
      console.error("Error fetching meeting times data:", error);
    }
  };

  // Function to group meeting times by term and sort them
  const groupMeetingTimesByTerm = (data: MeetingTime[]): GroupedData[] => {
    if (!Array.isArray(data)) {
      console.error("Invalid data format for groupMeetingTimesByTerm:", data);
      return [];
    }

    const grouped: { [key: string]: { title: string; data: MeetingTime[]; startDate: string } } = {};

    data.forEach((item) => {
      const term = item.term_name || "Unknown Term";
      const startDate = item.start_date || "1970-01-01";

      if (!grouped[term]) {
        grouped[term] = {
          title: term,
          data: [],
          startDate,
        };
      }

      grouped[term].data.push(item);
    });

    return Object.values(grouped)
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      .map((group) => ({
        title: group.title,
        startDate: group.startDate,
        data: [{ isHeader: true, title: group.title }, ...group.data],
      }));
  };

  useEffect(() => {
    getMeetingTimes();
  }, []);

  const renderMeetingTimeItem = ({
    item,
  }: {
    item: MeetingTime | { isHeader: boolean; title: string };
  }) => {
    if ("isHeader" in item) {
      return <Text style={styles.termHeader}>{item.title}</Text>;
    }

    

    return (
      <View style={styles.meetingTimeItem}>
        <View style={styles.meetingContent}>
          <View style={styles.textContainer}>
            <Text>{item.course_name}</Text>
            <Text>
              {item.day} {item.start_time} - {item.end_time}
            </Text>
            <Text>Location: {item.location || "TBA"}</Text>
          </View>
        </View>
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
      </Pressable>

      <Text style={styles.title}>MySchedule</Text>
      <SectionList
        sections={groupedData}
        keyExtractor={(item, index) =>
          "isHeader" in item ? `${item.title}-${index}` : item.id.toString()
        }
        renderItem={renderMeetingTimeItem}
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

