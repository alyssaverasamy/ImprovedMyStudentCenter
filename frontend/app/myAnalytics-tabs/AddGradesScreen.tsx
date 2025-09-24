import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    SafeAreaView,
    Button,
    TextInput,
    Pressable,
} from "react-native";
import { useUser } from "../../services/UserContext";
import { router } from "expo-router";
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

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function AddGradesScreen() {
    const { studentID } = useUser();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [activeClassIndex, setActiveClassIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const scrollViewRef = useRef<ScrollView>(null);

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

        const updatedClasses = addEvaluation(currentClasses, activeClassIndex, type);
        setCurrentClasses(updatedClasses);
        saveEvaluations(studentID, updatedClasses);
    };

    const handleRemoveEvaluation = (type: "tests" | "assignments", index: number) => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        const updatedClasses = removeEvaluation(currentClasses, activeClassIndex, type, index);
        setCurrentClasses(updatedClasses);
        saveEvaluations(studentID, updatedClasses);
    };

    const handleNavigateCard = (direction: "left" | "right") => {
        const newIndex = navigateCard(activeClassIndex, direction, currentClasses.length);
        setActiveClassIndex(newIndex);
        const cardWidth = SCREEN_WIDTH - 120;
        const offsetX = newIndex * (cardWidth + 120);
        scrollViewRef.current?.scrollTo({ x: offsetX, animated: true });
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
        updatedClasses[activeClassIndex][type][index][field] = value;

        // Trigger re-render with updated state
        setCurrentClasses(updatedClasses);

        // Save to storage
        saveEvaluations(studentID, updatedClasses);

        // Log updated state
        console.log("Updated Evaluations:", updatedClasses);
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
        updatedClasses[activeClassIndex][examType][field] = value;

        // Trigger re-render with updated state
        setCurrentClasses(updatedClasses);

        // Save to storage
        saveEvaluations(studentID, updatedClasses);

        // Log updated state
        console.log("Updated Evaluations:", updatedClasses);
    };

    const renderClassCard = (currentClass: CurrentClass) => {
        console.log('Class data:', currentClass);
        console.log('Midterm:', currentClass.midterm);
        console.log('Final:', currentClass.final);

        const evaluations = [currentClass.midterm, currentClass.final, ...currentClass.tests, ...currentClass.assignments].filter(Boolean);
        const { grade, isPredicted, message, trustworthiness, probabilityAnalysis, rule50Validation } = calculateCurrentGrade(evaluations);

        return (
            <View key={currentClass.class.id} style={styles.classCard}>
                <Text style={styles.courseCode}>{currentClass.class.course.id}</Text>
                <Text style={styles.courseName}>{currentClass.class.course.name}</Text>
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
                            <View style={[styles.probabilityContainer, { marginTop: 10 }]}>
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
                    </>
                )}
            </View>
        );
    };


    const renderExamSection = () => {
        const activeClass = currentClasses[activeClassIndex];
        if (!activeClass) return null;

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
                    <Text style={styles.tableColumn}>{activeClass.midterm.evaluation}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Weight"
                        keyboardType="numeric"
                        value={activeClass.midterm.weight}
                        onChangeText={(text) => handleExamChange("midterm", "weight", text)}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Grade (Optional)"
                        keyboardType="numeric"
                        value={activeClass.midterm.grade}
                        onChangeText={(text) => handleExamChange("midterm", "grade", text)}
                    />
                </View>

                {/* Final Row */}
                <View style={styles.tableRow}>
                    <Text style={styles.tableColumn}>{activeClass.final.evaluation}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Weight"
                        keyboardType="numeric"
                        value={activeClass.final.weight}
                        onChangeText={(text) => handleExamChange("final", "weight", text)}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Grade (Optional)"
                        keyboardType="numeric"
                        value={activeClass.final.grade}
                        onChangeText={(text) => handleExamChange("final", "grade", text)}
                    />
                </View>
            </View>
        );
    };

    const renderEvaluationSection = (type: "tests" | "assignments") => {
        const activeClass = currentClasses[activeClassIndex];
        if (!activeClass) return null;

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
                {activeClass[type].map((item, index) => (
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
                <Button
                    title={`Add ${type === "tests" ? "Test" : "Assignment"}`}
                    onPress={() => handleAddEvaluation(type)}
                />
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
            <Text style={styles.header}>Add Grades - Current Classes</Text>
            {error && <Text style={styles.error}>{error}</Text>}
            {currentClasses.length > 0 ? (
                <View style={{ flex: 1 }}>
                    <View style={styles.arrowsContainer}>
                        <Pressable
                            style={[styles.arrow, styles.leftArrow]}
                            onPress={() => handleNavigateCard("left")}
                        >
                            <Text style={styles.arrowText}>{"<"}</Text>
                        </Pressable>
                        <ScrollView
                            horizontal
                            pagingEnabled
                            ref={scrollViewRef}
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(event) => {
                                const cardWidth = SCREEN_WIDTH - 120;
                                const horizontalMargin = 60;
                                const offsetX = event.nativeEvent.contentOffset.x;
                                const newIndex = Math.round(offsetX / (cardWidth + horizontalMargin * 2));
                                setActiveClassIndex(newIndex);
                            }}
                            contentContainerStyle={styles.scrollContainer}
                        >
                            {currentClasses.map((entry, index) => (
                                <View key={`${entry.class.id}-${index}`}>{renderClassCard(entry)}</View>
                            ))}
                        </ScrollView>
                        <Pressable
                            style={[styles.arrow, styles.rightArrow]}
                            onPress={() => handleNavigateCard("right")}
                        >
                            <Text style={styles.arrowText}>{">"}</Text>
                        </Pressable>
                    </View>
                    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                        {renderExamSection()}
                        {renderEvaluationSection("tests")}
                        {renderEvaluationSection("assignments")}
                    </ScrollView>
                </View>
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
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    classCard: {
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f9f9f9",
        borderRadius: 20,
        padding: 20,
        width: SCREEN_WIDTH - 120,
        marginHorizontal: 60,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    scrollContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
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
    arrowsContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    arrow: {
        justifyContent: "center",
        alignItems: "center",
        width: 40,
        height: 40,
        backgroundColor: "#fff",
        borderRadius: 20,
    },
    leftArrow: {
        position: "absolute",
        left: 10,
        zIndex: 10,
    },
    rightArrow: {
        position: "absolute",
        right: 10,
    },
    arrowText: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#007AFF",
    },
    pagination: {
        flexDirection: "row",
        justifyContent: "center",
        marginVertical: 10,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#ccc",
        marginHorizontal: 5,
    },
    activeDot: {
        backgroundColor: "#007AFF",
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
    removeButton: {
        marginVertical: 5,
        justifyContent: "center",
        alignItems: "center",
    },
    removeButtonText: {
        color: "#FF0000", // Red text
        fontSize: 14,
        fontWeight: "bold",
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
    currentGrade: {
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 10,
        color: "#000000",
    },
    trustworthiness: {
        fontSize: 14,
        color: "#555",
        marginTop: 5,
    },
    probabilityContainer: {
        marginTop: 15,
        padding: 10,
        backgroundColor: "#f8f9fa",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    passProb: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 4,
    },
    gradeNeeded: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
    },
    riskLevel: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 4,
    },
    confidence: {
        fontSize: 12,
        color: "#666",
        fontStyle: "italic",
    },
    ruleTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 6,
    },
    ruleError: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 4,
    },
    ruleDetail: {
        fontSize: 13,
        color: "#333",
        marginBottom: 2,
    },
});
