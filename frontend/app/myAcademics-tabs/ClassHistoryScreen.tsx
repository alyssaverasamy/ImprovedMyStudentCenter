import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Link, useNavigation, useRouter } from "expo-router"; // Link for navigation


export default function ClassHistoryScreen() {
  const [data, setData] = useState<ClassHistory[]>([]);
  const router = useRouter();
  const navigation = useNavigation();

  const getClassHistory = async () => {
    try {
      const response = await Axios.get("http://localhost:5050/getClassHistory");
      console.log("Fetched Class History Data:", response.data);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching class history data:", error);
    }
  };

  useEffect(() => {
    getClassHistory();
  }, []);

  const renderClassHistory = ({ item }: { item: ClassHistory }) => (
    <View style={styles.classHistoryItem}>
      <Text>{item.course_id || "N/A"} - {item.course.name || "N/A"}</Text>
      <Text>Term: {item.term.desc || "N/A"}</Text>
      <Text>Grade: {item.grade || "N/A"}</Text>
      <Text>Status: {item.status || "N/A"}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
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
      <FlatList
        data={data}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={renderClassHistory}
      />
      
    </View>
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
    color: "#007AFF", // iOS-style blue color for back button
    marginRight: 5,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF", // iOS-style blue color
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  classHistoryItem: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
});
