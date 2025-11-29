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
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGradeAPI,
    calculateAdvancedGradeAPI,
    CurrentClass,
} from "../../services/addGradesService";
import CustomBackButton from "../../components/CustomBackButton";

export default function ClassAnalyticsScreen() {
    const { studentID } = useUser();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [classGrades, setClassGrades] = useState<{ [key: number]: any }>({});

    const loadData = useCallback(async () => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        try {
            const classes = await loadEvaluations(studentID, () => fetchCurrentClasses(studentID));
            setCurrentClasses(classes);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Error loading class data. Please try again.");
        }
    }, [studentID]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Refresh data when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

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
                            const result = await calculateAdvancedGradeAPI(studentID, evaluations);
                            grades[i] = result;
                        } catch (error) {
                            console.error(`Error calculating grade for class ${i}:`, error);
                            grades[i] = { grade: "Error", actualGrade: null, predictedGrade: null, isPredicted: false };
                        }
                    } else {
                        grades[i] = { grade: "No grades", actualGrade: null, predictedGrade: null, isPredicted: false };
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

        const gradeData = classGrades[index] || { grade: "Loading...", actualGrade: null, predictedGrade: null, isPredicted: false };

        // Check if analytics should be enabled
        const hasAllWeights = evaluations.every(evaluation =>
            evaluation.weight && evaluation.weight.trim() !== "" && !isNaN(parseFloat(evaluation.weight))
        );

        return (
            <View key={`${currentClass.class.id}-${index}`} style={styles.classItem}>
                <View style={styles.classHeader}>
                    <View style={styles.classInfo}>
                        <Text style={styles.courseCode}>
                            {currentClass.class.course.id}
                        </Text>
                        <Text style={styles.courseName}>
                            {currentClass.class.course.name}
                        </Text>
                    </View>
                    {gradeData.actualGrade && gradeData.predictedGrade ? (
                        <View style={styles.gradeDisplay}>
                            <Text style={styles.actualGrade}>
                                {gradeData.actualGrade}
                            </Text>
                            <Text style={styles.gradeLabel}>Current</Text>
                            <Text style={styles.predictedGrade}>
                                {gradeData.predictedGrade}
                            </Text>
                            <Text style={styles.predictedLabel}>Predicted</Text>
                        </View>
                    ) : (
                        <Text style={[
                            styles.currentGrade,
                            { color: gradeData.isPredicted ? '#02B3CE' : '#BBCD20' }
                        ]}>
                            {gradeData.grade}
                        </Text>
                    )}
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
            <CustomBackButton />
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
        backgroundColor: "#f2f2f7",
    },
    header: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
        marginTop: 8,
        color: "#0B335E",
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
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 3,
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
    courseCode: {
        fontSize: 16,
        fontWeight: "800",
        color: "#0B335E",
        marginBottom: 4,
        letterSpacing: 0.5,
    },
    courseName: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0B335E",
        lineHeight: 22,
    },
    currentGrade: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#02B3CE",
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    addGradesButton: {
        flex: 1,
        backgroundColor: "#02B3CE",
        paddingVertical: 10,
        borderRadius: 12,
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
        backgroundColor: "#BBCD20",
        paddingVertical: 10,
        borderRadius: 12,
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
    gradeDisplay: {
        alignItems: 'flex-end',
    },
    actualGrade: {
        fontSize: 20,
        color: "#02B3CE",
        fontWeight: "700",
        textAlign: "right",
    },
    gradeLabel: {
        fontSize: 10,
        color: "#02B3CE",
        fontWeight: "600",
        textAlign: "right",
        marginBottom: 6,
        opacity: 0.8,
    },
    predictedGrade: {
        fontSize: 16,
        color: "#9BB518",
        fontWeight: "700",
        textAlign: "right",
    },
    predictedLabel: {
        fontSize: 10,
        color: "#9BB518",
        fontWeight: "600",
        textAlign: "right",
        opacity: 0.9,
    },
});