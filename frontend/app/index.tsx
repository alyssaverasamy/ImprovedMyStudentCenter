import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, Pressable } from 'react-native';
import { Link } from 'expo-router';
import Axios from "axios";

export default function HomeScreen() {
  const [data,setData] = useState("");

  const getData = async()=>{
    const response = await Axios.get("http://localhost:5050/getData");
    setData(response.data);
  }

  useEffect(()=>{
    getData()
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sheridan thing</Text>
      <Link href="/dashboard" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Log In</Text>
        </Pressable>
      </Link>
      <Text>{data}</Text>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    //backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  bodyText: {
    fontSize: 18,
    //color: '#555',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 4,
    elevation: 3,
    //backgroundColor: 'black',
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: 'bold',
    letterSpacing: 0.25,
    //color: 'white',
  },
});
