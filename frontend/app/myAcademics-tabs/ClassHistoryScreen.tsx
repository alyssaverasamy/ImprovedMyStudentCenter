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
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";
import { colors } from "@/constants/Colors";

// Defining the type for grouped data (courses grouped by term)
interface GroupedData {
  title: string;
  data: (ClassHistory | { isHeader: boolean; title: string })[];
  startDate: string; // Used for sorting by term start date
}

export default function ClassHistoryScreen() {
   // Get studentID from context
  const { studentID } = useUser();

  // State to hold grouped class history data
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);

// Fetch class history data from the backend API
const getClassHistory = async () => {
  if (!studentID) {
    console.error("Student ID is missing");
    return;
  }
  try {
    const response = await Axios.get(`${api}/student/${studentID}/history`);

    console.log("Fetched Class History Data:", response.data);

    // Extract the actual data array from the response
    const grouped = groupClassesByTerm(response.data.data);
    setGroupedData(grouped);
  } catch (error) {
    console.error("Error fetching class history data:", error);
  }
};


  // Function to group classes by term and sort them in descending order by start date
  const groupClassesByTerm = (data: ClassHistory[]): GroupedData[] => {
    if (!Array.isArray(data)) {
        console.error("Invalid data format for groupClassesByTerm:", data);
        return [];
    }

    const grouped: { [key: string]: { title: string; data: ClassHistory[]; startDate: string } } = {};

    data.forEach((item) => {
        const term = item.class.term?.id || "Unknown Term";
        const startDate = item.class.term?.start_date || "1970-01-01"; // Fallback for missing start date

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
    getClassHistory();
  }, []);

  
  const renderClassItem = ({
    item,
}: {
    item: ClassHistory | { isHeader: boolean; title: string };
}) => {
    if ("isHeader" in item) {
        return <Text style={styles.termHeader}>{item.title}</Text>;
    }

    const displayGrade = item.grade === 200 ? "S" : item.grade;
    const courseName = item.class?.course?.name || "Unknown Course";
    const courseId = item.class?.course?.id || "N/A";

    const statusImage =
        item.status === "completed"
            ? require("../../assets/images/completed.png")
            : item.status === "in progress"
            ? require("../../assets/images/in-progress.png")
            : null;

    return (
        <View style={styles.classHistoryItem}>
            <View style={styles.classContent}>
                <View style={styles.textContainer}>
                    <Text>
                        {courseId} - {courseName}
                    </Text>
                    <Text>Grade: {displayGrade || "N/A"}</Text>
                </View>
                {statusImage && (
                    <Image source={statusImage} style={styles.statusImage} />
                )}
            </View>
        </View>
    );
};


  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />
      <Text style={styles.title}>Class History</Text>
      <SectionList
        sections={groupedData}
        keyExtractor={(item, index) =>
          "isHeader" in item ? `${item.title}-${index}` : item.class_id?.toString() || index.toString()
        }
        renderItem={renderClassItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 8,
    textAlign: "center",
  },
  termHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 0,
    marginBottom: 10,
    marginHorizontal: 15,
    backgroundColor: "#f9f9f9",
  },
  classHistoryItem: {
    marginBottom: 15,
    marginHorizontal: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  classContent: {
    flexDirection: "row",
    justifyContent: "space-between", 
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
    marginRight: 10,
  },
  statusImage: {
    width: 24,
    height: 24,
  },
});
