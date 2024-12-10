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
import { Overlay } from "react-native-elements"
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { FlatList } from "react-native";

// Define the type for meeting times data
interface Schedule{
  day: string;
  start_time: string;
  end_time: string;
  section_id: string;
  class_id: string;
  course_id: string;
  course_name: string;
};

interface GroupedData {
  title: string;
  data: (Schedule | { isHeader: boolean; title: string })[];
  startDate: string;
}

export default function MySchedule() {
  // Get studentID from context
  const { studentID } = useUser();

  // State to hold schedule data
  const [schedule, setScheduleData] = useState<Schedule[]>([]);

  

  // Function to group meeting times by term and sort them
  const getClassTimesData = async () =>{

    const response = await Axios.get(`${api}/student/${studentID}/schedule`);
    setScheduleData(response.data)
    console.log(schedule)

  };

  useEffect(() => {getClassTimesData();}, []);

  const renderClassItem = ({ item }: { item: Schedule }) => {
    console.log(item);
    return (
        <Text>{item.course_name} {item.course_id} - {item.class_id}</Text>
    )
  }

  const renderTimeItem = ({ item }: { item: Schedule }) => {
    console.log(item);
    return (
        <Text>{item.day} {item.start_time} - {item.end_time}</Text>
    )
  }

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
      <FlatList
                data={schedule}
                renderItem={renderClassItem}>
      </FlatList>

      <Text style={styles.title}>My Weekly Schedule</Text>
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

