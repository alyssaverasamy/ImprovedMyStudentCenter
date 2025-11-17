import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    Pressable,
    Modal,
    PanResponder,
    Animated,
    Dimensions,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
import { useUser } from "../../services/UserContext";
import { router, useLocalSearchParams } from "expo-router";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGradeAPI,
    calculateDropClassImpactAPI,
    calculateComprehensiveDropAnalysisAPI,
    calculateMinimumEffortScenariosAPI,
    CurrentClass,
    ComprehensiveDropAnalysis,
    MinimumEffortAnalysis,
} from "../../services/addGradesService";

import GradePredictionCard from "../../components/analytics/GradePredictionCard";
import WhatIfScenariosCard from "../../components/analytics/WhatIfScenariosCard";
import GradeTargetCard from "../../components/analytics/GradeTargetCard";
import DropAnalysisCard from "../../components/analytics/DropAnalysisCard";

export default function DetailedAnalyticsScreen() {
    const { studentID } = useUser();
    const { activeClassIndex } = useLocalSearchParams();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [dropImpact, setDropImpact] = useState<any>(null);
    const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
    const [showWhatIfModal, setShowWhatIfModal] = useState<boolean>(false);
    const [showTargetsModal, setShowTargetsModal] = useState<boolean>(false);
    const [showDropModal, setShowDropModal] = useState<boolean>(false);
    const [infoModalTranslateY] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [whatIfModalTranslateY] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [targetsModalTranslateY] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [dropModalTranslateY] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [infoBackdropOpacity] = useState(new Animated.Value(0));
    const [whatIfBackdropOpacity] = useState(new Animated.Value(0));
    const [targetsBackdropOpacity] = useState(new Animated.Value(0));
    const [dropBackdropOpacity] = useState(new Animated.Value(0));
    const [scenarioEvaluations, setScenarioEvaluations] = useState<any[]>([]);
    const [comprehensiveAnalysis, setComprehensiveAnalysis] = useState<ComprehensiveDropAnalysis | null>(null);
    const [gradeResult, setGradeResult] = useState<{
        grade: string;
        isPredicted: boolean;
        message?: string;
        trustworthiness?: string;
        probabilityAnalysis?: any;
        rule50Validation?: any;
    } | null>(null);
    const [minimumEffortAnalysis, setMinimumEffortAnalysis] = useState<MinimumEffortAnalysis>({
        scenarios: [],
        currentGrade: 0,
        remainingWeight: 0
    });
    const [scenarioResult, setScenarioResult] = useState<{
        grade: string;
        isPredicted: boolean;
        message?: string;
        trustworthiness?: string;
    }>({
        grade: "Loading...",
        isPredicted: false
    });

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

                // Calculate drop impact once classes are loaded
                if (classes.length > 0 && classIndex < classes.length) {
                    try {
                        const impact = await calculateDropClassImpactAPI(studentID, classes, classIndex);
                        setDropImpact(impact);

                        // Calculate comprehensive drop analysis
                        const comprehensive = await calculateComprehensiveDropAnalysisAPI(studentID, classes, classIndex);
                        setComprehensiveAnalysis(comprehensive);

                        // Initialize scenario evaluations with current grades
                        const currentClass = classes[classIndex];
                        const evaluations = [
                            currentClass.midterm,
                            currentClass.final,
                            ...currentClass.tests,
                            ...currentClass.assignments
                        ].filter(Boolean);
                        setScenarioEvaluations([...evaluations]);
                    } catch (impactErr) {
                        console.error("Error calculating drop impact:", impactErr);
                    }
                }
            } catch (err) {
                console.error(err);
                setError("Error loading class data. Please try again.");
            }
        };

        loadData();
    }, [studentID, classIndex]);

    // Reset modal positions when closed
    useEffect(() => {
        if (!showInfoModal) {
            infoModalTranslateY.setValue(SCREEN_HEIGHT);
            infoBackdropOpacity.setValue(0);
        }
    }, [showInfoModal]);

    useEffect(() => {
        if (!showWhatIfModal) {
            whatIfModalTranslateY.setValue(SCREEN_HEIGHT);
            whatIfBackdropOpacity.setValue(0);
        }
    }, [showWhatIfModal]);

    useEffect(() => {
        if (!showTargetsModal) {
            targetsModalTranslateY.setValue(SCREEN_HEIGHT);
            targetsBackdropOpacity.setValue(0);
        }
    }, [showTargetsModal]);

    useEffect(() => {
        if (!showDropModal) {
            dropModalTranslateY.setValue(SCREEN_HEIGHT);
            dropBackdropOpacity.setValue(0);
        }
    }, [showDropModal]);

    // Calculate grade using backend API
    useEffect(() => {
        const calculateGrade = async () => {
            if (studentID && currentClasses.length > 0 && classIndex < currentClasses.length) {
                const currentClass = currentClasses[classIndex];
                const evaluations = [
                    currentClass.midterm,
                    currentClass.final,
                    ...currentClass.tests,
                    ...currentClass.assignments
                ].filter(Boolean);

                if (evaluations.length > 0) {
                    try {
                        const result = await calculateCurrentGradeAPI(studentID, evaluations);
                        console.log('🎯 DetailedAnalyticsScreen: Setting grade result:', result);
                        setGradeResult(result);
                    } catch (error) {
                        console.error("Error calculating grade:", error);
                        setGradeResult({
                            grade: "Error loading grade",
                            isPredicted: false,
                            message: "Failed to calculate grade - check backend connection"
                        });
                    }
                }
            }
        };

        calculateGrade();
    }, [studentID, currentClasses, classIndex]);

    // Calculate minimum effort scenarios using backend API
    useEffect(() => {
        const calculateMinimumEffort = async () => {
            if (studentID && currentClasses.length > 0 && classIndex < currentClasses.length) {
                const currentClass = currentClasses[classIndex];
                const evaluations = [
                    currentClass.midterm,
                    currentClass.final,
                    ...currentClass.tests,
                    ...currentClass.assignments
                ].filter(Boolean);

                if (evaluations.length > 0) {
                    try {
                        console.log('🔍 DetailedAnalyticsScreen: About to calculate minimum effort with evaluations:', evaluations);
                        const result = await calculateMinimumEffortScenariosAPI(studentID, evaluations);
                        console.log('📊 DetailedAnalyticsScreen: Received analysis result:', result);
                        setMinimumEffortAnalysis(result);
                    } catch (error) {
                        console.error("Error calculating minimum effort scenarios:", error);
                        setMinimumEffortAnalysis({
                            scenarios: [],
                            currentGrade: 0,
                            remainingWeight: 0
                        });
                    }
                }
            }
        };

        calculateMinimumEffort();
    }, [studentID, currentClasses, classIndex]);

    // Calculate scenario result using backend API when scenarioEvaluations change
    useEffect(() => {
        const calculateScenarioResult = async () => {
            if (studentID && scenarioEvaluations.length > 0) {
                try {
                    const result = await calculateCurrentGradeAPI(studentID, scenarioEvaluations);
                    setScenarioResult({
                        grade: result.grade,
                        isPredicted: result.isPredicted,
                        message: result.message,
                        trustworthiness: result.trustworthiness
                    });
                } catch (error) {
                    console.error("Error calculating scenario result:", error);
                    setScenarioResult({
                        grade: "Error",
                        isPredicted: false,
                        message: "Failed to calculate scenario"
                    });
                }
            }
        };

        calculateScenarioResult();
    }, [studentID, scenarioEvaluations]);

    // Modal animation functions
    const openInfoModal = () => {
        setShowInfoModal(true);
        setTimeout(() => {
            Animated.parallel([
                Animated.spring(infoModalTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 10,
                }),
                Animated.timing(infoBackdropOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }, 50);
    };

    const closeInfoModal = () => {
        Animated.parallel([
            Animated.spring(infoModalTranslateY, {
                toValue: SCREEN_HEIGHT,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }),
            Animated.timing(infoBackdropOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowInfoModal(false);
        });
    };

    const openWhatIfModal = () => {
        setShowWhatIfModal(true);
        setTimeout(() => {
            Animated.parallel([
                Animated.spring(whatIfModalTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 10,
                }),
                Animated.timing(whatIfBackdropOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }, 50);
    };

    const closeWhatIfModal = () => {
        Animated.parallel([
            Animated.spring(whatIfModalTranslateY, {
                toValue: SCREEN_HEIGHT,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }),
            Animated.timing(whatIfBackdropOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowWhatIfModal(false);
        });
    };

    const openTargetsModal = () => {
        setShowTargetsModal(true);
        setTimeout(() => {
            Animated.parallel([
                Animated.spring(targetsModalTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 10,
                }),
                Animated.timing(targetsBackdropOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }, 50);
    };

    const closeTargetsModal = () => {
        Animated.parallel([
            Animated.spring(targetsModalTranslateY, {
                toValue: SCREEN_HEIGHT,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }),
            Animated.timing(targetsBackdropOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowTargetsModal(false);
        });
    };

    const openDropModal = () => {
        setShowDropModal(true);
        setTimeout(() => {
            Animated.parallel([
                Animated.spring(dropModalTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 10,
                }),
                Animated.timing(dropBackdropOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }, 50);
    };

    const closeDropModal = () => {
        Animated.parallel([
            Animated.spring(dropModalTranslateY, {
                toValue: SCREEN_HEIGHT,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }),
            Animated.timing(dropBackdropOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowDropModal(false);
        });
    };

    // Helper to get current modal's animated values
    const getCurrentModalValues = () => {
        if (showInfoModal) return { translateY: infoModalTranslateY, backdrop: infoBackdropOpacity, close: closeInfoModal };
        if (showWhatIfModal) return { translateY: whatIfModalTranslateY, backdrop: whatIfBackdropOpacity, close: closeWhatIfModal };
        if (showTargetsModal) return { translateY: targetsModalTranslateY, backdrop: targetsBackdropOpacity, close: closeTargetsModal };
        if (showDropModal) return { translateY: dropModalTranslateY, backdrop: dropBackdropOpacity, close: closeDropModal };
        return null;
    };

    // Pan responder for swipe-to-dismiss (only for handle area)
    const handlePanResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (evt, gestureState) => {
            // Only respond to clear downward swipes, not small movements
            return gestureState.dy > 15 && Math.abs(gestureState.dy) > Math.abs(gestureState.dx) * 2;
        },
        onPanResponderGrant: () => {
            // User started dragging the handle
        },
        onPanResponderMove: (evt, gestureState) => {
            const modalValues = getCurrentModalValues();
            if (modalValues && gestureState.dy > 0) {
                modalValues.translateY.setValue(gestureState.dy);
                // Fade backdrop as user drags
                const opacity = Math.max(0, 1 - (gestureState.dy / SCREEN_HEIGHT));
                modalValues.backdrop.setValue(opacity);
            }
        },
        onPanResponderRelease: (evt, gestureState) => {
            const modalValues = getCurrentModalValues();
            if (!modalValues) return;

            if (gestureState.dy > 100 || gestureState.vy > 1) {
                modalValues.close();
            } else {
                Animated.parallel([
                    Animated.spring(modalValues.translateY, {
                        toValue: 0,
                        useNativeDriver: true,
                    }),
                    Animated.timing(modalValues.backdrop, {
                        toValue: 1,
                        duration: 200,
                        useNativeDriver: true,
                    })
                ]).start();
            }
        },
    });

    // Handle slider value changes for what-if scenarios
    const updateScenarioGrade = (evaluationIndex: number, newGrade: string) => {
        const updatedEvaluations = [...scenarioEvaluations];
        updatedEvaluations[evaluationIndex] = {
            ...updatedEvaluations[evaluationIndex],
            grade: newGrade
        };
        setScenarioEvaluations(updatedEvaluations);
    };


    // Get current class and create evaluations array
    const currentClass = currentClasses[classIndex];
    if (!currentClass) {
        return (
            <SafeAreaView style={styles.container}>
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

    // Use grade result from state (calculated asynchronously via backend API)
    const { grade, isPredicted, message, trustworthiness, probabilityAnalysis, rule50Validation } =
        gradeResult || {
            grade: "Loading...",
            isPredicted: false,
            message: "Calculating grade...",
            trustworthiness: "0",
            probabilityAnalysis: null,
            rule50Validation: { isValid: true, message: null }
        };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerContainer}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.chevron}>{"<"}</Text>
                    <Text style={styles.backText}>Back</Text>
                </Pressable>

                <Pressable
                    style={styles.infoButton}
                    onPress={openInfoModal}
                >
                    <Text style={styles.infoIcon}>ℹ️</Text>
                </Pressable>
            </View>

            <Text style={styles.header}>
                {currentClass.class.course.id} - {currentClass.class.course.name}
            </Text>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {grade === "Error loading grade" ? (
                    <Text style={styles.error}>{message}</Text>
                ) : (
                    <>
                        <GradePredictionCard gradeResult={gradeResult || {
                            grade: "Loading...",
                            isPredicted: false,
                            message: "Calculating grade...",
                            trustworthiness: "0",
                            probabilityAnalysis: null,
                            rule50Validation: { isValid: true, message: null }
                        }} />

                        <View style={styles.actionsContainer}>
                            <Pressable
                                style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                                onPress={openWhatIfModal}
                            >
                                <Text style={styles.actionButtonText}>What-If Scenarios</Text>
                            </Pressable>

                            <Pressable
                                style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                                onPress={openTargetsModal}
                            >
                                <Text style={styles.actionButtonText}>Grade Target Calculator</Text>
                            </Pressable>

                            <Pressable
                                style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                                onPress={openDropModal}
                            >
                                <Text style={styles.actionButtonText}>Should I drop this class?</Text>
                            </Pressable>
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Info Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showInfoModal}
                onRequestClose={closeInfoModal}
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        { opacity: infoBackdropOpacity }
                    ]}
                >
                    <Pressable
                        style={styles.modalOverlayPressable}
                        onPress={closeInfoModal}
                    />
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: infoModalTranslateY }]
                            }
                        ]}
                    >
                        <View
                            style={styles.modalHandleArea}
                            {...handlePanResponder.panHandlers}
                        >
                            <View style={styles.modalHandle} />
                        </View>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Analytics Explained</Text>
                            <Pressable
                                style={styles.modalCloseButton}
                                onPress={closeInfoModal}
                            >
                                <Text style={styles.modalCloseText}>✕</Text>
                            </Pressable>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.explanationSection}>
                                <Text style={styles.explanationTitle}>📊 Predicted Overall Grade</Text>
                                <Text style={styles.explanationText}>
                                    Your estimated final grade based on current evaluation scores. When you have at least 2 grades entered,
                                    the system calculates your average performance and predicts how you'll perform on remaining evaluations.
                                </Text>
                            </View>

                            <View style={styles.explanationSection}>
                                <Text style={styles.explanationTitle}>🎯 Trustworthiness</Text>
                                <Text style={styles.explanationText}>
                                    How reliable the prediction is, based on the percentage of your grade that's been completed.
                                    Higher trustworthiness (closer to 100%) means more of your grade is finalized.
                                </Text>
                            </View>

                            <View style={styles.explanationSection}>
                                <Text style={styles.explanationTitle}>⚖️ Sheridan 50/50 Rule</Text>
                                <Text style={styles.explanationText}>
                                    Sheridan's academic policy requiring students to achieve at least 50% in both exam components
                                    (midterm/final) AND other work (assignments/tests) to pass, regardless of overall average.
                                </Text>
                            </View>

                            <View style={styles.explanationSection}>
                                <Text style={styles.explanationTitle}>🎲 Probability Analysis</Text>
                                <Text style={styles.explanationText}>
                                    Uses statistical modeling to calculate your likelihood of passing based on current performance.
                                    Shows the minimum grade needed on remaining work and assesses your risk level.
                                </Text>
                            </View>

                            <View style={styles.explanationSection}>
                                <Text style={styles.explanationTitle}>📈 Drop Class Analysis</Text>
                                <Text style={styles.explanationText}>
                                    Compares your predicted term and cumulative GPA in two scenarios: keeping the class vs. dropping it.
                                    Factors in your historical academic performance to show the real impact on your overall standings.
                                </Text>
                            </View>

                            <View style={styles.calculationNote}>
                                <Text style={styles.calculationTitle}>How We Calculate</Text>
                                <Text style={styles.calculationText}>
                                    • Weighted averages based on evaluation percentages{'\n'}
                                    • Performance prediction using your current grade trend{'\n'}
                                    • GPA conversion using Sheridan's 4.0 scale{'\n'}
                                    • Historical data integration for cumulative calculations
                                </Text>
                            </View>
                        </ScrollView>
                    </Animated.View>
                </Animated.View>
            </Modal>

            {/* What-If Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showWhatIfModal}
                onRequestClose={closeWhatIfModal}
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        { opacity: whatIfBackdropOpacity }
                    ]}
                >
                    <Pressable
                        style={styles.modalOverlayPressable}
                        onPress={closeWhatIfModal}
                    />
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: whatIfModalTranslateY }]
                            }
                        ]}
                    >
                        <View style={styles.modalHandleArea}>
                            <View style={styles.modalHandle} />
                        </View>

                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleContainer}>
                                <Text style={styles.modalTitle}>What-If Scenarios</Text>
                                <Text style={styles.modalSubtitle}>Adjust evaluation grades to see how they impact your overall grade</Text>
                            </View>
                            <Pressable
                                style={styles.modalCloseButton}
                                onPress={closeWhatIfModal}
                            >
                                <Text style={styles.modalCloseText}>✕</Text>
                            </Pressable>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollContent}>
                            <WhatIfScenariosCard
                                scenarioEvaluations={scenarioEvaluations}
                                scenarioResult={scenarioResult}
                                onUpdateScenarioGrade={updateScenarioGrade}
                            />
                        </ScrollView>
                    </Animated.View>
                </Animated.View>
            </Modal>

            {/* Targets Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showTargetsModal}
                onRequestClose={closeTargetsModal}
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        { opacity: targetsBackdropOpacity }
                    ]}
                >
                    <Pressable
                        style={styles.modalOverlayPressable}
                        onPress={closeTargetsModal}
                    />
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: targetsModalTranslateY }]
                            }
                        ]}
                    >
                        <View style={styles.modalHandleArea}>
                            <View style={styles.modalHandle} />
                        </View>

                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleContainer}>
                                <Text style={styles.modalTitle}>Grade Target Calculator</Text>
                                <Text style={styles.modalSubtitle}>See what grades you need on remaining evaluations to achieve your target</Text>
                            </View>
                            <Pressable
                                style={styles.modalCloseButton}
                                onPress={closeTargetsModal}
                            >
                                <Text style={styles.modalCloseText}>✕</Text>
                            </Pressable>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollContent}>
                            <GradeTargetCard minimumEffortAnalysis={minimumEffortAnalysis} />
                        </ScrollView>
                    </Animated.View>
                </Animated.View>
            </Modal>

            {/* Drop Analysis Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showDropModal}
                onRequestClose={closeDropModal}
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        { opacity: dropBackdropOpacity }
                    ]}
                >
                    <Pressable
                        style={styles.modalOverlayPressable}
                        onPress={closeDropModal}
                    />
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: dropModalTranslateY }]
                            }
                        ]}
                    >
                        <View style={styles.modalHandleArea}>
                            <View style={styles.modalHandle} />
                        </View>

                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleContainer}>
                                <Text style={styles.modalTitle}>Should I drop this class?</Text>
                                <Text style={styles.modalSubtitle}>Comprehensive analysis considering GPA impact, course availability, and prerequisites</Text>
                            </View>
                            <Pressable
                                style={styles.modalCloseButton}
                                onPress={closeDropModal}
                            >
                                <Text style={styles.modalCloseText}>✕</Text>
                            </Pressable>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollContent}>
                            {comprehensiveAnalysis && (
                                <DropAnalysisCard comprehensiveAnalysis={comprehensiveAnalysis} />
                            )}
                        </ScrollView>
                    </Animated.View>
                </Animated.View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
    },
    headerContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        paddingHorizontal: 16,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
    },
    infoButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: "#f1f5f9",
    },
    infoIcon: {
        fontSize: 18,
    },
    chevron: {
        fontSize: 20,
        color: "#3b82f6",
        marginRight: 5,
    },
    backText: {
        fontSize: 16,
        color: "#3b82f6",
    },
    header: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 20,
        paddingHorizontal: 16,
        textAlign: "center",
        lineHeight: 28,
        color: "#1e293b",
    },
    error: {
        color: "#ef4444",
        marginBottom: 16,
        paddingHorizontal: 16,
        textAlign: "center",
        fontSize: 16,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    actionsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    actionButtonText: {
        color: "#fff",
        fontSize: 13,
        fontWeight: "600",
        textAlign: "center",
        lineHeight: 16,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalOverlayPressable: {
        flex: 1,
    },
    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 0,
        height: "90%",
        width: "100%",
    },
    modalHandleArea: {
        paddingVertical: 20,
        paddingHorizontal: 50,
        alignItems: "center",
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: "#cbd5e1",
        borderRadius: 2,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    modalTitleContainer: {
        flex: 1,
        marginRight: 12,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 4,
    },
    modalSubtitle: {
        fontSize: 14,
        color: "#64748b",
        lineHeight: 18,
    },
    modalCloseButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: "#f1f5f9",
    },
    modalCloseText: {
        fontSize: 16,
        color: "#64748b",
        fontWeight: "bold",
    },
    explanationSection: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    explanationTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 8,
    },
    explanationText: {
        fontSize: 14,
        color: "#64748b",
        lineHeight: 20,
    },
    calculationNote: {
        backgroundColor: "#f8fafc",
        padding: 20,
        margin: 15,
        borderRadius: 10,
    },
    calculationTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1e293b",
        marginBottom: 8,
    },
    calculationText: {
        fontSize: 14,
        color: "#64748b",
        lineHeight: 20,
    },
    modalScrollContent: {
        padding: 16,
    },
});