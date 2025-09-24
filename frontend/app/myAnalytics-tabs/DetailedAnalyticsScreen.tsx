import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    Pressable,
} from "react-native";
import { useUser } from "../../services/UserContext";
import { router, useLocalSearchParams } from "expo-router";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGrade,
    CurrentClass,
} from "../../services/addGradesService";

export default function DetailedAnalyticsScreen() {
    const { studentID } = useUser();
    const { activeClassIndex } = useLocalSearchParams();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [error, setError] = useState<string | null>(null);

    const classIndex = activeClassIndex ? parseInt(activeClassIndex as string) : 0;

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

    if (currentClasses.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.chevron}>{"<"}</Text>
                    <Text style={styles.backText}>Back</Text>
                </Pressable>
                <Text style={styles.header}>Detailed Analytics</Text>
                {error && <Text style={styles.error}>{error}</Text>}
                <Text style={styles.noData}>Loading class data...</Text>
            </SafeAreaView>
        );
    }

    const currentClass = currentClasses[classIndex];
    if (!currentClass) {
        return (
            <SafeAreaView style={styles.container}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.chevron}>{"<"}</Text>
                    <Text style={styles.backText}>Back</Text>
                </Pressable>
                <Text style={styles.header}>Detailed Analytics</Text>
                <Text style={styles.error}>Class not found</Text>
            </SafeAreaView>
        );
    }

    const evaluations = [
        currentClass.midterm,
        currentClass.final,
        ...currentClass.tests,
        ...currentClass.assignments
    ].filter(Boolean);

    const { grade, isPredicted, message, trustworthiness, probabilityAnalysis, rule50Validation } = calculateCurrentGrade(evaluations);

    return (
        <SafeAreaView style={styles.container}>
            <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Text style={styles.chevron}>{"<"}</Text>
                <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Text style={styles.header}>Detailed Analytics</Text>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Class Information */}
                <View style={styles.classInfo}>
                    <Text style={styles.courseCode}>{currentClass.class.course.id}</Text>
                    <Text style={styles.courseName}>{currentClass.class.course.name}</Text>
                </View>

                {/* Grade Analysis */}
                <View style={styles.section}>
                    {message ? (
                        <Text style={styles.error}>{message}</Text>
                    ) : (
                        <>
                            <Text style={styles.currentGrade}>
                                {isPredicted ? "Predicted Overall Grade" : "Overall Grade"}: {grade}%
                            </Text>
                            {isPredicted && trustworthiness && (
                                <Text style={styles.trustworthiness}>
                                    Trustworthiness: {trustworthiness}
                                </Text>
                            )}

                            {/* 50/50 Rule Validation */}
                            {rule50Validation && (
                                <View style={styles.ruleContainer}>
                                    <Text style={[styles.ruleTitle, { color: rule50Validation.isValid ? '#22c55e' : '#ef4444' }]}>
                                        Sheridan 50/50 Rule: {rule50Validation.isValid ? "PASSED" : "VIOLATED"}
                                    </Text>
                                    {!rule50Validation.isValid && rule50Validation.message && (
                                        <Text style={[styles.ruleError, { color: '#ef4444' }]}>
                                            {rule50Validation.message}
                                        </Text>
                                    )}
                                    {rule50Validation.examAvg !== undefined && (
                                        <Text style={styles.ruleDetail}>
                                            Exam Average: {rule50Validation.examAvg.toFixed(1)}%
                                        </Text>
                                    )}
                                    {rule50Validation.otherAvg !== undefined && (
                                        <Text style={styles.ruleDetail}>
                                            Other Work Average: {rule50Validation.otherAvg.toFixed(1)}%
                                        </Text>
                                    )}
                                    {rule50Validation.overallAvg !== undefined && (
                                        <Text style={styles.ruleDetail}>
                                            Overall Average: {rule50Validation.overallAvg.toFixed(1)}%
                                        </Text>
                                    )}
                                </View>
                            )}

                            {/* Pass/Fail Probability Analysis */}
                            {probabilityAnalysis && (
                                <View style={styles.probabilityContainer}>
                                    <Text style={styles.sectionTitle}>Probability Analysis</Text>
                                    <Text style={[styles.passProb, { color: probabilityAnalysis.riskLevel === 'LOW' ? '#22c55e' : probabilityAnalysis.riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444' }]}>
                                        Pass Probability: {(probabilityAnalysis.passProb * 100).toFixed(1)}%
                                    </Text>
                                    <Text style={styles.gradeNeeded}>
                                        Grade needed to pass: {probabilityAnalysis.gradeNeededToPass.toFixed(1)}%
                                    </Text>
                                    <Text style={[styles.riskLevel, { color: probabilityAnalysis.riskLevel === 'LOW' ? '#22c55e' : probabilityAnalysis.riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444' }]}>
                                        Risk Level: {probabilityAnalysis.riskLevel}
                                    </Text>
                                    <Text style={styles.confidence}>
                                        Confidence: {probabilityAnalysis.confidenceLevel}
                                    </Text>
                                </View>
                            )}

                            {/* What-If Scenarios Section - Placeholder for future implementation */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>What-If Scenarios</Text>
                                <Text style={styles.comingSoon}>
                                    Interactive scenario testing coming soon!
                                </Text>
                            </View>
                        </>
                    )}
                </View>
            </ScrollView>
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
        textAlign: "center",
    },
    content: {
        flex: 1,
        paddingHorizontal: 10,
    },
    classInfo: {
        backgroundColor: "#f9f9f9",
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        alignItems: "center",
    },
    courseCode: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#000",
    },
    courseName: {
        fontSize: 16,
        color: "#555",
        marginTop: 4,
        textAlign: "center",
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 12,
        color: "#333",
    },
    currentGrade: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#000",
        textAlign: "center",
    },
    trustworthiness: {
        fontSize: 16,
        color: "#555",
        marginBottom: 15,
        textAlign: "center",
    },
    ruleContainer: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    ruleTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 8,
        textAlign: "center",
    },
    ruleError: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        textAlign: "center",
    },
    ruleDetail: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
        textAlign: "center",
    },
    probabilityContainer: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    passProb: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 8,
        textAlign: "center",
    },
    gradeNeeded: {
        fontSize: 14,
        color: "#333",
        marginBottom: 8,
        textAlign: "center",
    },
    riskLevel: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        textAlign: "center",
    },
    confidence: {
        fontSize: 12,
        color: "#666",
        fontStyle: "italic",
        textAlign: "center",
    },
    comingSoon: {
        fontSize: 14,
        color: "#999",
        textAlign: "center",
        fontStyle: "italic",
        padding: 20,
        backgroundColor: "#f8f9fa",
        borderRadius: 8,
    },
    noData: {
        textAlign: "center",
        fontSize: 16,
        color: "#999",
        marginTop: 50,
    },
});