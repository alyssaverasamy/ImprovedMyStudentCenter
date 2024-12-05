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

export default function AddGradesScreen() {
    const { studentID } = useUser(); // Get the student ID from context
    const [gpaData, setGPAData] = useState<TermGPA[]>([]); // State for all terms' GPA data
    const [error, setError] = useState<string | null>(null); // State for errors
    const [goalGPA, setGoalGPA] = useState<string>(""); // User input for Graduation GPA Goal
    const [extrapolatedData, setExtrapolatedData] = useState<TermGPA[]>([]);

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

            <Text style={styles.title}>Add Grades</Text>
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
