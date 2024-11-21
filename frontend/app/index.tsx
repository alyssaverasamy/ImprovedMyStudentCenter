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
      {item.personal_data && item.personal_data.length > 0 ? (
        item.personal_data.map((pd) => (
          <View key={pd.id}>
            <Text>Personal Data ID: {pd.id}</Text>
            <Text>Birth Date: {pd.birth_date || "N/A"}</Text>
            <Text>Gender: {pd.gender || "N/A"}</Text>
            <Text>Email: {pd.email || "N/A"}</Text>
          </View>
        ))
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
