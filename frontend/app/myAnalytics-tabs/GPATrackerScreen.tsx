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

    useEffect(() => {
        if (goalGPA && gpaData.length > 0) {
            handleGPAChange(goalGPA);
        }
    }, [gpaData]);

    // Handle GPA Goal Input and Extrapolation
    const handleGPAChange = (value: string) => {
        console.log("handleGPAChange called with:", value);
        console.log("gpaData length:", gpaData.length);

        const numericGoal = parseFloat(value);
        if (!isNaN(numericGoal) && numericGoal >= 0 && numericGoal <= 4) {
            setGoalGPA(value);

            // Generate realistic future projection based on current GPA
            if (gpaData.length > 0) {
                const currentGPA = gpaData[gpaData.length - 1].cumulative_gpa;
                const projectedSemesters: TermGPA[] = [
                    { term_id: "Winter 2025", term_gpa: numericGoal, cumulative_gpa: (currentGPA + numericGoal) / 2 },
                    { term_id: "Fall 2025", term_gpa: numericGoal, cumulative_gpa: numericGoal },
                ];
                console.log("Setting extrapolated data:", projectedSemesters);
                setExtrapolatedData(projectedSemesters);
            } else {
                console.log("No GPA data available yet");
            }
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
            <View style={styles.header}>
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
            </View>

            {error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.goalContainer}>
                <Text style={styles.goalTitle}>Set Your Graduation GPA Goal</Text>
                <Text style={styles.goalSubtitle}>Track your progress towards your target (0.0 - 4.0)</Text>
                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.goalInput}
                        keyboardType="numeric"
                        placeholder="3.8"
                        value={goalGPA}
                        onChangeText={handleGPAChange}
                        maxLength={3}
                    />
                    <Text style={styles.inputLabel}>GPA</Text>
                </View>
                {goalGPA && parseFloat(goalGPA) > 0 && gpaData.length > 0 && (
                    <View style={styles.goalFeedbackContainer}>
                        <Text style={[
                            styles.goalFeedback,
                            {
                                color: parseFloat(goalGPA) >= gpaData[gpaData.length - 1].cumulative_gpa
                                    ? "#059669" // Green for achievable/improvement
                                    : "#dc2626" // Red for decline
                            }
                        ]}>
                            {parseFloat(goalGPA) >= gpaData[gpaData.length - 1].cumulative_gpa
                                ? `Projecting improvement to ${goalGPA} GPA`
                                : `Showing decline scenario to ${goalGPA} GPA`
                            }
                        </Text>
                        <Text style={styles.goalDifference}>
                            {parseFloat(goalGPA) >= gpaData[gpaData.length - 1].cumulative_gpa
                                ? `+${(parseFloat(goalGPA) - gpaData[gpaData.length - 1].cumulative_gpa).toFixed(2)} point increase`
                                : `${(parseFloat(goalGPA) - gpaData[gpaData.length - 1].cumulative_gpa).toFixed(2)} point decrease`
                            }
                        </Text>
                    </View>
                )}
            </View>

            {error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : gpaData.length > 0 ? (
                <View>
                    <GPATrackerGraph gpaData={gpaData} extrapolatedData={extrapolatedData} />

                    {/* Summary Stats */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{gpaData[gpaData.length - 1]?.cumulative_gpa.toFixed(2)}</Text>
                            <Text style={styles.statLabel}>Current GPA</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{gpaData.length}</Text>
                            <Text style={styles.statLabel}>Terms Completed</Text>
                        </View>
                        {goalGPA && (
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: parseFloat(goalGPA) > gpaData[gpaData.length - 1]?.cumulative_gpa ? "#ef4444" : "#22c55e" }]}>
                                    {goalGPA}
                                </Text>
                                <Text style={styles.statLabel}>Target GPA</Text>
                            </View>
                        )}
                    </View>
                </View>
            ) : (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading your GPA data...</Text>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
        position: "relative",
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        position: "absolute",
        left: 0,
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
        fontSize: 20,
        fontWeight: "bold",
        color: "#1f2937",
    },
    goalContainer: {
        backgroundColor: "#f8fafc",
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    goalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1f2937",
        marginBottom: 4,
    },
    goalSubtitle: {
        fontSize: 14,
        color: "#6b7280",
        marginBottom: 16,
    },
    inputRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    goalInput: {
        borderWidth: 2,
        borderColor: "#e5e7eb",
        borderRadius: 8,
        padding: 12,
        fontSize: 18,
        fontWeight: "600",
        backgroundColor: "#f9fafb",
        textAlign: "center",
        width: 80,
        color: "#1f2937",
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: "500",
        color: "#6b7280",
    },
    goalFeedbackContainer: {
        marginTop: 16,
        padding: 12,
        backgroundColor: "#f8fafc",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    goalFeedback: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 4,
    },
    goalDifference: {
        fontSize: 12,
        color: "#6b7280",
        fontWeight: "500",
    },
    statsContainer: {
        backgroundColor: "#f8fafc",
        borderRadius: 8,
        padding: 16,
        marginTop: 16,
        flexDirection: "row",
        justifyContent: "space-around",
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    statItem: {
        alignItems: "center",
    },
    statValue: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#3b82f6",
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: "#6b7280",
        fontWeight: "500",
        textAlign: "center",
    },
    errorContainer: {
        backgroundColor: "#fee2e2",
        borderRadius: 12,
        padding: 20,
        marginVertical: 20,
        borderWidth: 1,
        borderColor: "#fecaca",
    },
    errorText: {
        fontSize: 16,
        color: "#dc2626",
        textAlign: "center",
        fontWeight: "500",
    },
    loadingContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 40,
        marginVertical: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    loadingText: {
        fontSize: 16,
        color: "#6b7280",
        fontWeight: "500",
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
