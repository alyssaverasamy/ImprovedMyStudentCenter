import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { Link } from 'expo-router';
import Axios from "axios";

export default function HomeScreen() {
  const [data, setData] = useState([]);

  const getData = async () => {
    try {
      const response = await Axios.get("http://localhost:5050/getData");
      console.log("Fetched Data:", response.data); // Debugging data
      setData(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const renderStudent = ({ item }) => (
    <View style={styles.studentItem}>
      <Text>Student ID: {item.id?.toString() || "N/A"}</Text>
      <Text>First Name: {item.first_name || "N/A"}</Text>
      <Text>Last Name: {item.last_name || "N/A"}</Text>
      <Text>Created At: {item.created_at ? new Date(item.created_at).toLocaleString() : "N/A"}</Text>
  
      {/* Render personal_data if it exists */}
      {item.personal_data ? (
        <View style={styles.personalDataItem}>
          <Text>Birth Date: {item.personal_data.birth_date || "N/A"}</Text>
          <Text>Gender: {item.personal_data.gender || "N/A"}</Text>
          <Text>Email: {item.personal_data.email || "N/A"}</Text>
        </View>
      ) : (
        <Text>No Personal Data Available</Text>
      )}
    </View>
  );
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sheridan thing</Text>
      <Link href="/dashboard" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Log In</Text>
        </Pressable>
      </Link>
      <FlatList
        data={data}
        keyExtractor={(item, index) => item.std_id?.toString() || index.toString()}
        renderItem={renderStudent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  studentItem: {
    marginVertical: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
  },
  personalDataItem: {
    marginTop: 10,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: '#ccc',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 4,
    elevation: 3,
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: 'bold',
    letterSpacing: 0.25,
  },
});
