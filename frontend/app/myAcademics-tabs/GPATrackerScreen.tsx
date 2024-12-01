import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Pressable,
    FlatList,
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { TermGPA } from "@/interfaces/TermGPA.interface";
import GPATrackerGraph from "@/components/GPATrackerGraph"; // Import the graph component

export default function GPATrackerScreen() {
    const { studentID } = useUser(); // Get the student ID from context
    const [gpaData, setGPAData] = useState<TermGPA[]>([]); // State for all terms' GPA data
    const [error, setError] = useState<string | null>(null); // State for errors

    // Fetch GPA data for all terms
    const fetchAllGPAs = async () => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        try {
            const response = await Axios.get(`${api}/student/${studentID}/gpa/all`);
            console.log("Fetched GPA Data for All Terms:", response.data);
            setGPAData(response.data);
            setError(null); // Clear any existing errors
        } catch (err) {
            console.error("Error fetching GPA data:", err);
            setError("Unable to fetch GPA data. Please try again later.");
        }
    };

    useEffect(() => {
        fetchAllGPAs();
    }, []);

    const renderTermGPA = ({ item }: { item: TermGPA }) => (
        <View style={styles.gpaItem}>
            <Text style={styles.termText}>
                <Text style={styles.bold}>Term:</Text> {item.term_id}
            </Text>
            <Text style={styles.gpaText}>
                <Text style={styles.bold}>Term GPA:</Text> {item.term_gpa.toFixed(2)}
            </Text>
            <Text style={styles.gpaText}>
                <Text style={styles.bold}>Cumulative GPA:</Text> {item.cumulative_gpa.toFixed(2)}
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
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

            {gpaData.length > 0 ? (
                <View>
                    {/* Render GPA Graph */}
                    <GPATrackerGraph gpaData={gpaData} />

                    {/* Render GPA List */}
                    <FlatList
                        data={gpaData}
                        keyExtractor={(item, index) => `${item.term_id}-${index}`}
                        renderItem={renderTermGPA}
                    />
                </View>
            ) : (
                <Text>Loading GPA data...</Text>
            )}
        </SafeAreaView>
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
    gpaItem: {
        marginBottom: 10,
        padding: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 5,
        backgroundColor: "#fff",
    },
    termText: {
        fontSize: 16,
        marginBottom: 5,
    },
    gpaText: {
        fontSize: 16,
    },
    bold: {
        fontWeight: "bold",
    },
    error: {
        fontSize: 16,
        color: "red",
        marginBottom: 10,
    },
});
