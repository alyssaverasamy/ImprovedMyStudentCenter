import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    Pressable,
    Alert,
} from "react-native";
import { useUser } from "../../services/UserContext";
import { router } from "expo-router";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGradeAPI,
    CurrentClass,
} from "../../services/addGradesService";

export default function ClassAnalyticsScreen() {
    const { studentID } = useUser();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [classGrades, setClassGrades] = useState<{ [key: number]: string }>({});

    useEffect(() => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const loadData = async () => {
            try {
                const classes = await loadEvaluations(studentID, () => fetchCurrentClasses(studentID));
                setCurrentClasses(classes);
            } catch (err) {
                console.error(err);
                setError("Error loading class data. Please try again.");
            }
        };

        loadData();
    }, [studentID]);

    // Calculate grades for all classes using backend API
    useEffect(() => {
        const calculateGrades = async () => {
            if (studentID && currentClasses.length > 0) {
                const grades: { [key: number]: string } = {};

                for (let i = 0; i < currentClasses.length; i++) {
                    const currentClass = currentClasses[i];
                    const evaluations = [
                        currentClass.midterm,
                        currentClass.final,
                        ...currentClass.tests,
                        ...currentClass.assignments
                    ].filter(Boolean);

                    if (evaluations.length > 0) {
                        try {
                            const result = await calculateCurrentGradeAPI(studentID, evaluations);
                            grades[i] = result.grade;
                        } catch (error) {
                            console.error(`Error calculating grade for class ${i}:`, error);
                            grades[i] = "Error";
                        }
                    } else {
                        grades[i] = "No grades";
                    }
                }

                setClassGrades(grades);
            }
        };

        calculateGrades();
    }, [studentID, currentClasses]);

    const handleAddGrades = (classIndex: number) => {
        // Navigate to Add Grades screen with the class index
        router.push({
            pathname: "/myAnalytics-tabs/AddGradesScreen",
            params: { activeClassIndex: classIndex }
        });
    };

    const handleAnalytics = (classIndex: number, currentClass: CurrentClass) => {
        const evaluations = [
            currentClass.midterm,
            currentClass.final,
            ...currentClass.tests,
            ...currentClass.assignments
        ].filter(Boolean);

        // Check if all evaluations have weights
        const hasAllWeights = evaluations.every(evaluation =>
            evaluation.weight && evaluation.weight.trim() !== "" && !isNaN(parseFloat(evaluation.weight))
        );

        if (!hasAllWeights) {
            Alert.alert(
                "Complete Weights Required",
                "Complete evaluation weights in 'Add Grades' to view analytics",
                [{ text: "OK" }]
            );
            return;
        }

        // Navigate to Analytics screen with the class index
        router.push({
            pathname: "/myAnalytics-tabs/DetailedAnalyticsScreen",
            params: { activeClassIndex: classIndex }
        });
    };

    const renderClassItem = (currentClass: CurrentClass, index: number) => {
        const evaluations = [
            currentClass.midterm,
            currentClass.final,
            ...currentClass.tests,
            ...currentClass.assignments
        ].filter(Boolean);

        const grade = classGrades[index] || "Loading...";

        // Check if analytics should be enabled
        const hasAllWeights = evaluations.every(evaluation =>
            evaluation.weight && evaluation.weight.trim() !== "" && !isNaN(parseFloat(evaluation.weight))
        );

        return (
            <View key={`${currentClass.class.id}-${index}`} style={styles.classItem}>
                <View style={styles.classHeader}>
                    <View style={styles.classInfo}>
                        <Text style={styles.courseTitle}>
                            {currentClass.class.course.id} - {currentClass.class.course.name}
                        </Text>
                    </View>
                    <Text style={styles.currentGrade}>{grade}</Text>
                </View>

                <View style={styles.buttonContainer}>
                    <Pressable
                        style={styles.addGradesButton}
                        onPress={() => handleAddGrades(index)}
                    >
                        <Text style={styles.addGradesButtonText}>Add Grades</Text>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.analyticsButton,
                            !hasAllWeights && styles.analyticsButtonDisabled
                        ]}
                        onPress={() => handleAnalytics(index, currentClass)}
                    >
                        <Text style={[
                            styles.analyticsButtonText,
                            !hasAllWeights && styles.analyticsButtonTextDisabled
                        ]}>
                            Analytics
                        </Text>
                    </Pressable>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Text style={styles.chevron}>{"<"}</Text>
                <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Text style={styles.header}>Class Analytics</Text>

            {error && <Text style={styles.error}>{error}</Text>}

            {currentClasses.length > 0 ? (
                <ScrollView style={styles.classList} showsVerticalScrollIndicator={false}>
                    {currentClasses.map((classItem, index) => renderClassItem(classItem, index))}
                </ScrollView>
            ) : (
                <Text style={styles.noClasses}>No current classes found.</Text>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    chevron: {
        fontSize: 20,
        color: "#007AFF",
        marginRight: 5,
    },
    backText: {
        fontSize: 16,
        color: "#007AFF",
    },
    header: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    error: {
        color: "red",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    classList: {
        flex: 1,
        paddingHorizontal: 10,
    },
    classItem: {
        backgroundColor: "#f9f9f9",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    classHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    classInfo: {
        flex: 1,
        marginRight: 10,
    },
    courseTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#000",
    },
    currentGrade: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#007AFF",
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    addGradesButton: {
        flex: 1,
        backgroundColor: "#007AFF",
        paddingVertical: 10,
        borderRadius: 8,
        marginRight: 6,
        alignItems: "center",
    },
    addGradesButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    analyticsButton: {
        flex: 1,
        backgroundColor: "#34C759",
        paddingVertical: 10,
        borderRadius: 8,
        marginLeft: 6,
        alignItems: "center",
    },
    analyticsButtonDisabled: {
        backgroundColor: "#E5E5EA",
    },
    analyticsButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    analyticsButtonTextDisabled: {
        color: "#8E8E93",
    },
    noClasses: {
        textAlign: "center",
        fontSize: 16,
        color: "#999",
        marginTop: 50,
    },
});