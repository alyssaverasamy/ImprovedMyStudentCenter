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

// Defining the type for grouped data (courses grouped by term)
interface GroupedData {
  title: string;
  data: (ClassHistory | { isHeader: boolean; title: string })[];
  startDate: string;
}

export default function ClassHistoryScreen() {
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);

  const getClassHistory = async () => {
    try {
      const response = await Axios.get("http://localhost:5050/getClassHistory");
      console.log("Fetched Class History Data:", response.data);

      // Group courses by term
      const grouped = groupClassesByTerm(response.data);
      setGroupedData(grouped);
    } catch (error) {
      console.error("Error fetching class history data:", error);
    }
  };

  // Function to group classes by term and sort by date
  const groupClassesByTerm = (data: ClassHistory[]): GroupedData[] => {
    const grouped: { [key: string]: { title: string; data: ClassHistory[]; startDate: string } } =
      {};

    data.forEach((item) => {
      const term = item.term.desc;
      const startDate = item.term.start_date;

      if (!grouped[term]) {
        grouped[term] = {
          title: term,
          data: [],
          startDate,
        };
      }

      grouped[term].data.push(item);
    });

    // Convert the grouped courses into an array and sort by term startDate
    return Object.values(grouped)
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      .map((group) => ({
        title: group.title,
        startDate: group.startDate,
        data: [
          { isHeader: true, title: group.title }, // Adds the header object to the data (the term)
          ...group.data,
        ],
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
      // If the item is a header
      return <Text style={styles.termHeader}>{item.title}</Text>;
    }
  
    // If the item is a ClassHistory object
    // decided that grade percentage of 200 is equal to S (pass/fail course)
    const displayGrade = item.grade === 200 ? "S" : item.grade;
    
    //status of course within course history displays image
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
              {item.course_id || "N/A"} - {item.course.name || "N/A"}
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

      <Text style={styles.title}>Class History</Text>
      <SectionList
        sections={groupedData}
        keyExtractor={(item, index) =>
          "isHeader" in item ? `${item.title}-${index}` : item.id?.toString() || index.toString()
        }
        renderItem={renderClassItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
    margin: 0,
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
    marginLeft: 15,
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
