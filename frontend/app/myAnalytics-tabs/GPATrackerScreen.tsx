import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Pressable,
    FlatList,
    TextInput
} from "react-native";
import Axios from "axios";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { TermGPA } from "@/interfaces/TermGPA.interface";
import GPATrackerGraph from "@/components/GPATrackerGraph";

export default function GPATrackerScreen() {
    const { studentID } = useUser(); // Get the student ID from context
    const [gpaData, setGPAData] = useState<TermGPA[]>([]); // State for all terms' GPA data
    const [error, setError] = useState<string | null>(null); // State for errors
    const [goalGPA, setGoalGPA] = useState<string>(""); // User input for Graduation GPA Goal
    const [extrapolatedData, setExtrapolatedData] = useState<TermGPA[]>([]);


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

    // Handle GPA Goal Input and Extrapolation
    const handleGPAChange = (value: string) => {
        const numericGoal = parseFloat(value);
        if (!isNaN(numericGoal) && numericGoal >= 0 && numericGoal <= 4) {
            setGoalGPA(value);

            // Extrapolate data points
            const remainingSemesters: TermGPA[] = [
                { term_id: "Fall 2024", term_gpa: numericGoal, cumulative_gpa: numericGoal },
                { term_id: "Fall 2025", term_gpa: numericGoal, cumulative_gpa: numericGoal },
              ];
            setExtrapolatedData(remainingSemesters);
        } else {
            setGoalGPA("");
            setExtrapolatedData([]);
        }
    };

    // const renderTermGPA = ({ item }: { item: TermGPA }) => (
    //     <View style={styles.gpaItem}>
    //         <Text style={styles.termText}>
    //             <Text style={styles.bold}>Term:</Text> {item.term_id}
    //         </Text>
    //         <Text style={styles.gpaText}>
    //             <Text style={styles.bold}>Term GPA:</Text> {item.term_gpa.toFixed(2)}
    //         </Text>
    //         <Text style={styles.gpaText}>
    //             <Text style={styles.bold}>Cumulative GPA:</Text> {item.cumulative_gpa.toFixed(2)}
    //         </Text>
    //     </View>
    // );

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

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Graduation GPA Goal (0.0 - 4.0):</Text>
                <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Enter your goal GPA"
                    value={goalGPA}
                    onChangeText={handleGPAChange}
                />
            </View>

            {gpaData.length > 0 ? (
                <View>
                    {/* Render GPA Graph */}
                    <GPATrackerGraph gpaData={gpaData} extrapolatedData={extrapolatedData} />

                    {/* Render GPA List */}
                    {/* <FlatList
                        data={gpaData}
                        keyExtractor={(item, index) => `${item.term_id}-${index}`}
                        renderItem={renderTermGPA}
                    /> */}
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
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 5,
        padding: 10,
        fontSize: 16,
        backgroundColor: "#fff",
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
