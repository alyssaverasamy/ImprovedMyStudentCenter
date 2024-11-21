import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

export default function MyAcademicsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>myAcademics</Text>
      </View>
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>Enrollment</Text>
        <View style={styles.subtitleLine} />
      </View>
      <View style={styles.divider} />
      <Text style={styles.item}>Course Enrollment</Text>
      <View style={styles.divider} />
      <Text style={styles.item}>Intent to Register</Text>
      <View style={styles.divider} />
      <Text style={styles.item}>Program Requirements</Text>
      <View style={styles.divider} />
      <Link href="/myAcademics-tabs/ClassHistoryScreen">
        <Text style={[styles.item, { color: 'blue' }]}>Class History</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingVertical: 48,
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 0,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  subtitle: {
    fontSize: 18,
    paddingRight: 10,
  },
  subtitleLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#d3d3d3',
  },
  item: {
    fontSize: 18,
    paddingVertical: 6,
    textAlign: 'left',
  },
  divider: {
    height: 1,
    backgroundColor: '#d3d3d3',
    marginVertical: 8,
  },
});
