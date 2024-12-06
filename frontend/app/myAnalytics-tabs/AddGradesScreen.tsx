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
import Axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { router } from "expo-router";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Evaluation = {
    evaluation: string;
    weight: string;
    grade?: string; //optional in case grade has not been received yet
};

type CurrentClass = {
    class: {
        id: number;
        course: {
            id: string; // Course code
            name: string; // Course name
        };
        term: {
            id: string;
            start_date: string;
            end_date: string;
        };
    };
    tests: Evaluation[];
    assignments: Evaluation[];
};

export default function AddGradesScreen() {
    const { studentID } = useUser();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [activeClassIndex, setActiveClassIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const scrollViewRef = useRef<ScrollView>(null);


    const storageKey = `evaluations_${studentID}`;

    // Load evaluations from Async Storage
    useEffect(() => {
        const loadEvaluations = async () => {
            try {
                const storedData = await AsyncStorage.getItem(storageKey);
                if (storedData) {
                    setCurrentClasses(JSON.parse(storedData));
                } else {
                    fetchCurrentClasses();
                }
            } catch (err) {
                console.error("Error loading evaluations from storage:", err);
            }
        };

        loadEvaluations();
    }, [studentID]);

    // Fetch data if not available in storage
    const fetchCurrentClasses = async () => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }

        try {
            const response = await Axios.get(`${api}/student/${studentID}/history`);
            const allClasses = response.data?.data || [];

            const currentDate = new Date();
            const filteredClasses = allClasses
                .filter((entry: CurrentClass) => {
                    const term = entry.class?.term;
                    if (!term || !term.start_date || !term.end_date) return false;

                    const startDate = new Date(term.start_date);
                    const endDate = new Date(term.end_date);

                    return currentDate >= startDate && currentDate <= endDate;
                })
                .map((entry: CurrentClass) => ({
                    ...entry,
                    tests: [],
                    assignments: [],
                }));

            setCurrentClasses(filteredClasses);
            setError(null);
        } catch (err) {
            console.error("Error fetching current classes:", err);
            setError("Unable to fetch current semester classes. Please try again later.");
        }
    };

    // Save evaluations to Async Storage
    const saveEvaluations = async (updatedClasses: CurrentClass[]) => {
        try {
            await AsyncStorage.setItem(storageKey, JSON.stringify(updatedClasses));
        } catch (err) {
            console.error("Error saving evaluations to storage:", err);
        }
    };

    const handleAddEvaluation = (type: "tests" | "assignments") => {
        setCurrentClasses((prev) => {
            const updatedClasses = [...prev];
            const evaluations = updatedClasses[activeClassIndex][type];

            evaluations.push({
                evaluation: `${type === "tests" ? "Test" : "Assignment"} ${evaluations.length + 1
                    }`,
                weight: "",
            });

            saveEvaluations(updatedClasses);
            return updatedClasses;
        });
    };

    const handleNavigateCard = (direction: "left" | "right") => {
        const totalClasses = currentClasses.length;
    
        let newIndex = activeClassIndex;
        if (direction === "left") {
            console.log("Left arrow clicked");
            newIndex = activeClassIndex === 0 ? totalClasses - 1 : activeClassIndex - 1;
        } else if (direction === "right") {
            console.log("Right arrow clicked");
            newIndex = activeClassIndex === totalClasses - 1 ? 0 : activeClassIndex + 1;
        }
    
        setActiveClassIndex(newIndex);
    
        // Scroll to the updated index and center the card
        const cardWidth = SCREEN_WIDTH - 120; // Card width matches `styles.classCard`
        const horizontalMargin = 60; // Match left/right margin
        const offsetX = newIndex * (cardWidth + horizontalMargin * 2);
    
        scrollViewRef.current?.scrollTo({
            x: offsetX,
            animated: true,
        });
    };
    

    const handleEvaluationChange = (
        type: "tests" | "assignments",
        index: number,
        field: "weight" | "grade",
        value: string
    ) => {
        setCurrentClasses((prev) => {
            const updatedClasses = [...prev];
            updatedClasses[activeClassIndex][type][index][field] = value;

            saveEvaluations(updatedClasses);
            return updatedClasses;
        });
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
                    <View key={index} style={styles.tableRow}>
                        <Text style={styles.tableColumn}>{item.evaluation}</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Weight"
                            keyboardType="numeric"
                            value={item.weight}
                            onChangeText={(text) =>
                                handleEvaluationChange(type, index, "weight", text)
                            }
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Grade (Optional)"
                            keyboardType="numeric"
                            value={item.grade}
                            onChangeText={(text) =>
                                handleEvaluationChange(type, index, "grade", text)
                            }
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
                onPress={() => {
                    router.back();
                }}
            >
                <Text style={styles.chevron}>{"<"}</Text>
                <Text style={styles.backText}>Back</Text>
            </Pressable>
            <Text style={styles.header}>Add Grades - Current Classes</Text>
            {error && <Text style={styles.error}>{error}</Text>}
            {currentClasses.length > 0 ? (
                <View style={{ flex: 1 }}>
                    <View style={styles.arrowsContainer}>
                        {/* Left Arrow */}
                        <Pressable style={[styles.arrow, styles.leftArrow]} onPress={() => handleNavigateCard("left")}>
                            <Text style={styles.arrowText}>{"<"}</Text>
                        </Pressable>

                        <ScrollView
                            horizontal
                            pagingEnabled
                            ref={scrollViewRef}
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(event) => {
                                const cardWidth = SCREEN_WIDTH - 120; // Match card width
                                const horizontalMargin = 60;
                                const offsetX = event.nativeEvent.contentOffset.x;
                                const newIndex = Math.round(offsetX / (cardWidth + horizontalMargin * 2));
                                setActiveClassIndex(newIndex);
                            }}
                            contentContainerStyle={styles.scrollContainer}
                        >
                            {currentClasses.map((entry, index) => (
                                <View key={index} style={styles.classCard}>
                                    <Text style={styles.courseCode}>{entry.class.course.id}</Text>
                                    <Text style={styles.courseName}>{entry.class.course.name}</Text>
                                </View>
                            ))}
                        </ScrollView>


                        {/* Right Arrow */}
                        <Pressable style={[styles.arrow, styles.rightArrow]} onPress={() => handleNavigateCard("right")}>
                            <Text style={styles.arrowText}>{">"}</Text>
                        </Pressable>
                    </View>

                    <View style={styles.pagination}>
                        {currentClasses.map((_, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.dot,
                                    activeClassIndex === index && styles.activeDot,
                                ]}
                            />
                        ))}
                    </View>
                    {renderEvaluationSection("tests")}
                    {renderEvaluationSection("assignments")}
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
        width: SCREEN_WIDTH - 120, // Adjust width
        marginHorizontal: 60, // Add horizontal margin for centering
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
    tableRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    tableColumn: {
        flex: 1,
        textAlign: "center",
        fontSize: 14,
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
});
