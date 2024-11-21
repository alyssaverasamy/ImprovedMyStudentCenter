import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { Link } from 'expo-router';
import Axios from "axios";

export default function HomeScreen() {
  const [data, setData] = useState([]);

  const getData = async () => {
    try {
      const response = await Axios.get("http://localhost:5050/getData");
      setData(response.data); // Set the fetched data
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const renderStudent = ({ item }) => (
    <View style={styles.studentItem}>
      <Text>ID: {item.std_id}</Text>
      <Text>First Name: {item.first_name}</Text>
      <Text>Last Name: {item.last_name}</Text>
      <Text>Created At: {new Date(item.created_at).toLocaleString()}</Text>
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
      {/* Render the data using FlatList */}
      <FlatList
        data={data} // Pass the fetched data
        keyExtractor={(item) => item.std_id.toString()} // Use std_id as the unique key
        renderItem={renderStudent} // Render each student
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
