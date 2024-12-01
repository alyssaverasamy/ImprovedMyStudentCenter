import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  SafeAreaView,
  Pressable,
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { GPACourse } from "@/interfaces/GPACourse.interface";
import { GPAData } from "@/interfaces/GPAData.interface";

// Component
export default function GPATrackerScreen() {
  const { studentID } = useUser(); // Get the student ID from context
  const [gpaData, setGPAData] = useState<GPAData | null>(null); // State for GPA data
  const [error, setError] = useState<string | null>(null); // State for errors

  // Fetch GPA data
  const fetchGPAData = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }

    try {
      const term_id = "Winter 2024";
      const response = await Axios.get(`${api}/student/${studentID}/gpa`, {
        params: { term_id },
      });

      console.log("Fetched GPA Data:", response.data);
      setGPAData(response.data);
      setError(null); // Clear any existing errors
    } catch (err) {
      console.error("Error fetching GPA data:", err);
      setError("Unable to fetch GPA data. Please try again later.");
    }
  };

  // Effect to fetch GPA data when component mounts
  useEffect(() => {
    fetchGPAData();
  }, []);

  // Render each course item
  const renderCourseItem = ({ item }: { item: GPACourse }) => (
    <View style={styles.courseItem}>
      <Text>Class ID: {item.class_id}</Text>
      <Text>Grade: {item.grade}</Text>
      <Text>Weight: {item.weight}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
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

      <Text style={styles.title}>GPA Tracker</Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {gpaData ? (
        <View>
          <Text style={styles.details}>
            <Text style={styles.bold}>Term ID:</Text> {gpaData.term_id}
          </Text>
          <Text style={styles.details}>
            <Text style={styles.bold}>GPA:</Text> {gpaData.gpa.toFixed(2)}
          </Text>
          <SectionList
            sections={[
              {
                title: `Term ${gpaData.term_id}`,
                data: gpaData.courses,
              },
            ]}
            keyExtractor={(item, index) => item.class_id || index.toString()}
            renderItem={renderCourseItem}
            renderSectionHeader={({ section: { title } }) => (
              <Text style={styles.termHeader}>{title}</Text>
            )}
          />
        </View>
      ) : (
        <Text>Loading GPA data...</Text>
      )}
    </SafeAreaView>
  );
}

// Styles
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
  details: {
    fontSize: 16,
    marginBottom: 10,
  },
  bold: {
    fontWeight: "bold",
  },
  error: {
    fontSize: 16,
    color: "red",
    marginBottom: 10,
  },
  termHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 10,
    backgroundColor: "#f0f0f0",
    padding: 5,
  },
  courseItem: {
    marginBottom: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
});
