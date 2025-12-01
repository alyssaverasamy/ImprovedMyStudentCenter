import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert, ImageBackground, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { login } from '../services/authService';
import { useUser } from "../services/UserContext";

export default function LoginScreen() {
  const [studentID, setStudentIDInput] = useState('');
  const [password, setPassword] = useState('');
  const { setStudentID, setFirstName } = useUser(); // Access setUser from UserContext
  const router = useRouter();

  const handleLogin = async () => {
    
    if (!studentID || !password) {
      Alert.alert('Error', 'Please enter both Student ID and Password');
      return;
    }

    try {
      const result = await login(studentID, password);
      console.log(result);
      if (result.success) {
        setStudentID(studentID); // Store the id throughout the app :)
        setFirstName(result.firstName || result.first_name); // Store the first name
        router.push('/dashboard');
      } else {
        Alert.alert('Error', 'Invalid Student ID or Password');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred while logging in. Please try again later.');
    }
  };

  return (
    <ImageBackground
      source={require('../assets/images/svg-background.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Image
            source={require('../assets/images/sheridan-logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.appTitle}>MyStudentCenter</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.welcomeTitle}>Welcome Back!</Text>

          <Text style={styles.inputLabel}>Student Number</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="person" size={28} color="#FFFFFF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your student number"
              placeholderTextColor="#B0B0B0"
              keyboardType="number-pad"
              value={studentID}
              onChangeText={setStudentIDInput}
            />
          </View>

          <Text style={styles.inputLabel}>Password</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="lock" size={28} color="#FFFFFF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#B0B0B0"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <Pressable style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Sign In</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  headerContainer: {
    position: 'absolute',
    top: 60,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  logoImage: {
    width: 40,
    height: 40,
    tintColor: '#FFFFFF',
    marginRight: 2,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'System',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  formContainer: {
    width: '100%',
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 30,
    fontWeight: '800',
    fontFamily: 'Inter',
    color: '#FFFFFF',
    marginBottom: 40,
    textAlign: 'center',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 8 },
    textShadowRadius: 12,
  },
  inputLabel: {
    alignSelf: 'flex-start',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter',
    color: '#FFFFFF',
    marginBottom: 8,
    marginLeft: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 60,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  inputIcon: {
    marginLeft: 15,
    marginRight: 10,
  },
  input: {
    flex: 1,
    padding: 18,
    fontSize: 16,
    fontFamily: 'Inter',
    color: '#FFFFFF',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    width: 315,
    borderRadius: 50,
    backgroundColor: '#02B3CE',
    marginTop: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  buttonText: {
    fontSize: 24,
    fontWeight: '800',
    fontFamily: 'Inter',
    color: '#FFFFFF',
    letterSpacing: 1.2,
  },
});
