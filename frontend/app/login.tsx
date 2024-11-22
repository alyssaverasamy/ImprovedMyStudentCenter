import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { login } from '../services/authService';
import { useUser } from "../services/UserContext";

export default function LoginScreen() {
  const [studentID, setStudentIDInput] = useState('');
  const [password, setPassword] = useState('');
  const { setStudentID } = useUser(); // Access setUser from UserContext
  const router = useRouter();

  const handleLogin = async () => {
    if (!studentID || !password) {
      Alert.alert('Error', 'Please enter both Student ID and Password');
      return;
    }

    try {
      const result = await login(studentID, password);
      if (result.success) {
        setStudentID(studentID); // Store the id throughout the app :)
        router.push('/dashboard');
      } else {
        Alert.alert('Error', 'Invalid Student ID or Password');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred while logging in. Please try again later.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Log In</Text>
      <TextInput
        style={styles.input}
        placeholder="Student ID"
        keyboardType="number-pad"
        value={studentID}
        onChangeText={setStudentIDInput}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Pressable style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Log In</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 4,
    backgroundColor: '#0068ff',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
