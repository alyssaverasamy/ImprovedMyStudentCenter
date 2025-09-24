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
import {
    loadEvaluations,
    fetchCurrentClasses,
    saveEvaluations,
    calculateCurrentGrade,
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

    const classIndex = initialClassIndex ? parseInt(initialClassIndex as string) : 0;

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
                <View style={styles.tableRow}>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Evaluation</Text>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Weight</Text>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Grade</Text>
                </View>

                {/* Midterm Row */}
                <View style={styles.tableRow}>
                    <Text style={styles.tableColumn}>{currentClass.midterm.evaluation}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Weight"
                        keyboardType="numeric"
                        value={currentClass.midterm.weight}
                        onChangeText={(text) => handleExamChange("midterm", "weight", text)}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Grade (Optional)"
                        keyboardType="numeric"
                        value={currentClass.midterm.grade}
                        onChangeText={(text) => handleExamChange("midterm", "grade", text)}
                    />
                </View>

                {/* Final Row */}
                <View style={styles.tableRow}>
                    <Text style={styles.tableColumn}>{currentClass.final.evaluation}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Weight"
                        keyboardType="numeric"
                        value={currentClass.final.weight}
                        onChangeText={(text) => handleExamChange("final", "weight", text)}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Grade (Optional)"
                        keyboardType="numeric"
                        value={currentClass.final.grade}
                        onChangeText={(text) => handleExamChange("final", "grade", text)}
                    />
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
                <View style={styles.tableRow}>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Evaluation</Text>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Weight</Text>
                    <Text style={[styles.tableColumn, styles.columnHeader]}>Grade</Text>
                </View>
                {currentClass[type].map((item, index) => (
                    <View key={`${item.evaluation}-${index}`} style={styles.tableRow}>
                        <Pressable
                            onPress={() => handleRemoveEvaluation(type, index)}
                            style={styles.removeIcon}
                        >
                            <FontAwesome name="trash" size={20} color="red" />
                        </Pressable>
                        <Text style={styles.tableColumn}>{item.evaluation}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Weight"
                            keyboardType="numeric"
                            value={item.weight}
                            onChangeText={(text) => handleEvaluationChange(type, index, "weight", text)}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Grade (Optional)"
                            keyboardType="numeric"
                            value={item.grade}
                            onChangeText={(text) => handleEvaluationChange(type, index, "grade", text)}
                        />
                    </View>
                ))}
                <Pressable
                    style={styles.addButton}
                    onPress={() => handleAddEvaluation(type)}
                >
                    <Text style={styles.addButtonText}>
                        Add {type === "tests" ? "Test" : "Assignment"}
                    </Text>
                </Pressable>
            </View>
        );
    };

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
                <Text style={styles.header}>Add Grades</Text>
                {error && <Text style={styles.error}>{error}</Text>}
                <Text style={styles.noClasses}>Loading class data...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Text style={styles.chevron}>{"<"}</Text>
                <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Text style={styles.header}>Add Grades</Text>

            {/* Class Information Card */}
            <View style={styles.classCard}>
                <Text style={styles.courseCode}>{currentClass.class.course.id}</Text>
                <Text style={styles.courseName}>{currentClass.class.course.name}</Text>
                <Text style={styles.inputInstructions}>
                    Enter weights and grades for your evaluations
                </Text>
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
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    classCard: {
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f9f9f9",
        borderRadius: 16,
        padding: 20,
        marginHorizontal: 10,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    inputContainer: {
        flex: 1,
        paddingHorizontal: 10,
    },
    courseCode: {
        fontSize: 18,
        fontWeight: "bold",
    },
    courseName: {
        fontSize: 16,
        color: "#555",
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
        marginTop: 20,
        marginHorizontal: 20,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
    },
    columnHeader: {
        fontWeight: "bold",
        marginBottom: 5,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 5,
        padding: 5,
        marginHorizontal: 5,
    },
    addButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
    },
    addButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    removeIcon: {
        marginRight: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    tableRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    tableColumn: {
        flex: 1,
        fontSize: 14,
        textAlign: "center",
    },
    inputInstructions: {
        fontSize: 14,
        color: "#666",
        marginTop: 8,
        textAlign: "center",
    },
});
