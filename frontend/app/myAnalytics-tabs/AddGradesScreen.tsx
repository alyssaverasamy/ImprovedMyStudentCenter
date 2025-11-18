import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    TextInput,
    Pressable,
} from "react-native";
import { useUser } from "../../services/UserContext";
import { router, useLocalSearchParams } from "expo-router";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import CustomBackButton from "../../components/CustomBackButton";
import {
    loadEvaluations,
    fetchCurrentClasses,
    saveEvaluations,
    addEvaluation,
    removeEvaluation,
    navigateCard,
    CurrentClass,
    Evaluation,
} from "../../services/addGradesService";

export default function AddGradesScreen() {
    const { studentID } = useUser();
    const { activeClassIndex: initialClassIndex } = useLocalSearchParams();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [currentClass, setCurrentClass] = useState<CurrentClass | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [weightValidation, setWeightValidation] = useState<{ isValid: boolean; message: string; totalWeight: number } | null>(null);

    const classIndex = initialClassIndex ? parseInt(initialClassIndex as string) : 0;

    const validateWeights = (classData: CurrentClass) => {
        const midtermWeight = parseFloat(classData.midterm.weight) || 0;
        const finalWeight = parseFloat(classData.final.weight) || 0;
        const testsWeight = classData.tests.reduce((sum, test) => sum + (parseFloat(test.weight) || 0), 0);
        const assignmentsWeight = classData.assignments.reduce((sum, assignment) => sum + (parseFloat(assignment.weight) || 0), 0);

        const totalWeight = midtermWeight + finalWeight + testsWeight + assignmentsWeight;

        if (totalWeight === 100) {
            setWeightValidation(null);
        } else if (totalWeight < 100) {
            const remaining = 100 - totalWeight;
            setWeightValidation({
                isValid: false,
                message: `Add ${remaining.toFixed(1)}% more weight to reach 100%`,
                totalWeight
            });
        } else {
            setWeightValidation({
                isValid: false,
                message: "Weights exceed 100%. Analytics require exactly 100% total weight.",
                totalWeight
            });
        }
    };

    useEffect(() => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const loadData = async () => {
            try {
                const classes = await loadEvaluations(studentID, () => fetchCurrentClasses(studentID));
                setCurrentClasses(classes);
                if (classes[classIndex]) {
                    setCurrentClass(classes[classIndex]);
                    validateWeights(classes[classIndex]);
                }
            } catch (err) {
                console.error(err);
                setError("Error loading evaluations. Please try again.");
            }
        };

        loadData();
    }, [studentID]);


    const handleAddEvaluation = (type: "tests" | "assignments") => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const updatedClasses = addEvaluation(currentClasses, classIndex, type);
        setCurrentClasses(updatedClasses);
        setCurrentClass(updatedClasses[classIndex]);
        saveEvaluations(studentID, updatedClasses);
        validateWeights(updatedClasses[classIndex]);
    };

    const handleRemoveEvaluation = (type: "tests" | "assignments", index: number) => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const updatedClasses = removeEvaluation(currentClasses, classIndex, type, index);
        setCurrentClasses(updatedClasses);
        setCurrentClass(updatedClasses[classIndex]);
        saveEvaluations(studentID, updatedClasses);
        validateWeights(updatedClasses[classIndex]);
    };

    const handleEvaluationChange = (
        type: "tests" | "assignments",
        index: number,
        field: "weight" | "grade",
        value: string
    ) => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const updatedClasses = [...currentClasses];
        updatedClasses[classIndex][type][index][field] = value;

        setCurrentClasses(updatedClasses);
        setCurrentClass(updatedClasses[classIndex]);
        saveEvaluations(studentID, updatedClasses);
        validateWeights(updatedClasses[classIndex]);
    };

    const handleExamChange = (
        examType: "midterm" | "final",
        field: "weight" | "grade",
        value: string
    ) => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const updatedClasses = [...currentClasses];
        updatedClasses[classIndex][examType][field] = value;

        setCurrentClasses(updatedClasses);
        setCurrentClass(updatedClasses[classIndex]);
        saveEvaluations(studentID, updatedClasses);
        validateWeights(updatedClasses[classIndex]);
    };

    const renderClassCard = (currentClass: CurrentClass) => {
        return (
            <View key={currentClass.class.id} style={styles.classCard}>
                <Text style={styles.courseCode}>{currentClass.class.course.id}</Text>
                <Text style={styles.courseName}>{currentClass.class.course.name}</Text>
                <Text style={styles.inputInstructions}>
                    Enter weights and grades for your evaluations
                </Text>
            </View>
        );
    };


    const renderExamSection = () => {
        if (!currentClass) return null;

        return (
            <View style={styles.section}>
                <Text style={styles.sectionHeader}>Exams</Text>

                {/* Midterm Card */}
                <View style={styles.evaluationCard}>
                    <View style={styles.evaluationHeader}>
                        <Text style={styles.evaluationTitle}>{currentClass.midterm.evaluation}</Text>
                    </View>
                    <View style={styles.inputRow}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Weight (%)</Text>
                            <TextInput
                                style={styles.modernInput}
                                placeholder="0"
                                keyboardType="numeric"
                                value={currentClass.midterm.weight}
                                onChangeText={(text) => handleExamChange("midterm", "weight", text)}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Grade (Optional)</Text>
                            <TextInput
                                style={styles.modernInput}
                                placeholder="0"
                                keyboardType="numeric"
                                value={currentClass.midterm.grade}
                                onChangeText={(text) => handleExamChange("midterm", "grade", text)}
                            />
                        </View>
                    </View>
                </View>

                {/* Final Card */}
                <View style={styles.evaluationCard}>
                    <View style={styles.evaluationHeader}>
                        <Text style={styles.evaluationTitle}>{currentClass.final.evaluation}</Text>
                    </View>
                    <View style={styles.inputRow}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Weight (%)</Text>
                            <TextInput
                                style={styles.modernInput}
                                placeholder="0"
                                keyboardType="numeric"
                                value={currentClass.final.weight}
                                onChangeText={(text) => handleExamChange("final", "weight", text)}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Grade (Optional)</Text>
                            <TextInput
                                style={styles.modernInput}
                                placeholder="0"
                                keyboardType="numeric"
                                value={currentClass.final.grade}
                                onChangeText={(text) => handleExamChange("final", "grade", text)}
                            />
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const renderEvaluationSection = (type: "tests" | "assignments") => {
        if (!currentClass) return null;

        return (
            <View style={styles.section}>
                <Text style={styles.sectionHeader}>
                    {type === "tests" ? "Tests" : "Assignments"}
                </Text>

                {currentClass[type].map((item, index) => (
                    <View key={`${item.evaluation}-${index}`} style={styles.evaluationCard}>
                        <View style={styles.evaluationHeader}>
                            <Text style={styles.evaluationTitle}>{item.evaluation}</Text>
                            <Pressable
                                onPress={() => handleRemoveEvaluation(type, index)}
                                style={styles.deleteButton}
                            >
                                <FontAwesome name="trash" size={16} color="#ef4444" />
                            </Pressable>
                        </View>
                        <View style={styles.inputRow}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Weight (%)</Text>
                                <TextInput
                                    style={styles.modernInput}
                                    placeholder="0"
                                    keyboardType="numeric"
                                    value={item.weight}
                                    onChangeText={(text) => handleEvaluationChange(type, index, "weight", text)}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Grade (Optional)</Text>
                                <TextInput
                                    style={styles.modernInput}
                                    placeholder="0"
                                    keyboardType="numeric"
                                    value={item.grade}
                                    onChangeText={(text) => handleEvaluationChange(type, index, "grade", text)}
                                />
                            </View>
                        </View>
                    </View>
                ))}

                <Pressable
                    style={styles.addButton}
                    onPress={() => handleAddEvaluation(type)}
                >
                    <Text style={styles.addButtonText}>
                        + Add {type === "tests" ? "Test" : "Assignment"}
                    </Text>
                </Pressable>
            </View>
        );
    };

    if (!currentClass) {
        return (
            <SafeAreaView style={styles.container}>
                <CustomBackButton text="Class Analytics" />
                <View style={styles.compactHeader}>
                    <Text style={styles.headerTitle}>Add Grades</Text>
                    {error && <Text style={styles.error}>{error}</Text>}
                    <Text style={styles.noClasses}>Loading class data...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <CustomBackButton text="Class Analytics" />

            {/* Compact Header with Course Info */}
            <View style={styles.compactHeader}>
                <Text style={styles.headerTitle}>Add Grades: <Text style={styles.courseCode}>{currentClass.class.course.id}</Text></Text>
                <Text style={styles.courseName}>{currentClass.class.course.name}</Text>
                <Text style={styles.inputInstructions}>
                    Enter weights and grades for your evaluations
                </Text>
                {weightValidation && (
                    <View style={[
                        styles.weightValidationContainer,
                        { backgroundColor: weightValidation.isValid ? "#dcfce7" : "#fee2e2" }
                    ]}>
                        <Text style={[
                            styles.weightValidationText,
                            { color: weightValidation.isValid ? "#166534" : "#dc2626" }
                        ]}>
                            {weightValidation.message} (Current: {weightValidation.totalWeight.toFixed(1)}%)
                        </Text>
                    </View>
                )}
            </View>

            {/* Input Sections */}
            <ScrollView style={styles.inputContainer} showsVerticalScrollIndicator={false}>
                {renderExamSection()}
                {renderEvaluationSection("tests")}
                {renderEvaluationSection("assignments")}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
    },
    compactHeader: {
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 8,
        marginTop: 8,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 8,
    },
    inputContainer: {
        flex: 1,
        paddingHorizontal: 0,
    },
    courseCode: {
        fontSize: 18,
        fontWeight: "700",
        color: "#3b82f6",
    },
    courseName: {
        fontSize: 16,
        color: "#64748b",
        marginBottom: 8,
        fontWeight: "500",
    },
    inputInstructions: {
        fontSize: 14,
        color: "#64748b",
        fontStyle: "italic",
    },
    noClasses: {
        marginTop: 20,
        fontSize: 16,
        color: "#999",
        textAlign: "center",
    },
    error: {
        color: "red",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    section: {
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 8,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 12,
        color: "#1e293b",
        textAlign: "center",
    },
    columnHeader: {
        fontWeight: "bold",
        marginBottom: 8,
        fontSize: 16,
        color: "#374151",
    },
    input: {
        flex: 1,
        borderWidth: 2,
        borderColor: "#e5e7eb",
        borderRadius: 8,
        padding: 12,
        marginHorizontal: 6,
        fontSize: 16,
        backgroundColor: "#ffffff",
        color: "#1f2937",
    },
    addButton: {
        backgroundColor: "#3b82f6",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8,
        shadowColor: "#3b82f6",
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    addButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
    evaluationCard: {
        backgroundColor: "#f8fafc",
        borderRadius: 12,
        padding: 12,
        marginBottom: 6,
        marginHorizontal: 0,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        shadowColor: "#000",
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 2,
    },
    evaluationHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    evaluationTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1e293b",
        flex: 1,
    },
    deleteButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: "#fee2e2",
        borderWidth: 1,
        borderColor: "#fecaca",
    },
    inputRow: {
        flexDirection: "row",
        gap: 8,
    },
    inputGroup: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: "500",
        color: "#64748b",
        marginBottom: 6,
    },
    modernInput: {
        borderWidth: 2,
        borderColor: "#e5e7eb",
        borderRadius: 10,
        padding: 10,
        fontSize: 16,
        backgroundColor: "#ffffff",
        color: "#1f2937",
        fontWeight: "500",
        textAlign: "center",
    },
    weightValidationContainer: {
        marginTop: 12,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "transparent",
    },
    weightValidationText: {
        fontSize: 13,
        fontWeight: "600",
        textAlign: "center",
    },
});
