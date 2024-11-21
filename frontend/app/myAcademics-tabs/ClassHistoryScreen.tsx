import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import Axios from "axios";

export default function ClassHistoryScreen() {
  const [data, setData] = useState([]);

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

  const renderClassHistory = ({ item }) => (
    <View style={styles.classHistoryItem}>
      <Text>Student Name: {`${item.student.first_name || "N/A"} ${item.student.last_name || "N/A"}`}</Text>
      <Text>Course Name: {item.course.name || "N/A"}</Text>
      <Text>Course Description: {item.course.desc || "N/A"}</Text>
      <Text>Credit Hours: {item.course.credit_hours || "N/A"}</Text>
      <Text>Weekly Hours: {item.course.weekly_hours || "N/A"}</Text>
      <Text>Term: {item.term.desc || "N/A"}</Text>
      <Text>Term Dates: {item.term.start_date && item.term.end_date ? `${new Date(item.term.start_date).toLocaleDateString()} - ${new Date(item.term.end_date).toLocaleDateString()}` : "N/A"}</Text>
      <Text>Grade: {item.grade || "N/A"}</Text>
      <Text>Status: {item.status || "N/A"}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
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
