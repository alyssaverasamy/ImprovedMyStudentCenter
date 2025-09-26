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
    TextInput,
} from "react-native";
import Slider from '@react-native-community/slider';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
import { useUser } from "../../services/UserContext";
import { router, useLocalSearchParams } from "expo-router";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGrade,
    calculateCurrentGradeAPI,
    calculateDropClassImpactAPI,
    calculateComprehensiveDropAnalysisAPI,
    calculateMinimumEffortScenariosAPI,
    CurrentClass,
    ComprehensiveDropAnalysis,
    MinimumEffortAnalysis,
} from "../../services/addGradesService";

export default function DetailedAnalyticsScreen() {
    const { studentID } = useUser();
    const { activeClassIndex } = useLocalSearchParams();
    const [currentClasses, setCurrentClasses] = useState<CurrentClass[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [dropImpact, setDropImpact] = useState<any>(null);
    const [showDropAnalysis, setShowDropAnalysis] = useState<boolean>(false);
    const [showInfoModal, setShowInfoModal] = useState<boolean>(false);
    const [modalTranslateY] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [backdropOpacity] = useState(new Animated.Value(0));
    const [showWhatIfScenarios, setShowWhatIfScenarios] = useState<boolean>(false);
    const [scenarioEvaluations, setScenarioEvaluations] = useState<any[]>([]);
    const [comprehensiveAnalysis, setComprehensiveAnalysis] = useState<ComprehensiveDropAnalysis | null>(null);
    const [showMinimumEffort, setShowMinimumEffort] = useState<boolean>(false);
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

    // Reset modal position when closed
    useEffect(() => {
        if (!showInfoModal) {
            modalTranslateY.setValue(SCREEN_HEIGHT);
            backdropOpacity.setValue(0);
        }
    }, [showInfoModal]);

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
    const openModal = () => {
        setShowInfoModal(true);
        // Small delay to ensure modal is mounted before animation
        setTimeout(() => {
            Animated.parallel([
                Animated.spring(modalTranslateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 100,
                    friction: 10,
                }),
                Animated.timing(backdropOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        }, 50);
    };

    const closeModal = () => {
        Animated.parallel([
            Animated.spring(modalTranslateY, {
                toValue: SCREEN_HEIGHT,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }),
            Animated.timing(backdropOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowInfoModal(false);
        });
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
            if (gestureState.dy > 0) {
                modalTranslateY.setValue(gestureState.dy);
                // Fade backdrop as user drags
                const opacity = Math.max(0, 1 - (gestureState.dy / SCREEN_HEIGHT));
                backdropOpacity.setValue(opacity);
            }
        },
        onPanResponderRelease: (evt, gestureState) => {
            if (gestureState.dy > 100 || gestureState.vy > 1) {
                closeModal();
            } else {
                Animated.parallel([
                    Animated.spring(modalTranslateY, {
                        toValue: 0,
                        useNativeDriver: true,
                    }),
                    Animated.timing(backdropOpacity, {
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
                    onPress={openModal}
                >
                    <Text style={styles.infoIcon}>ℹ️</Text>
                </Pressable>
            </View>

            <Text style={styles.header}>
                {currentClass.class.course.id} - {currentClass.class.course.name}
            </Text>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

                {/* Grade Analysis */}
                <View style={styles.section}>
                    {grade === "Error loading grade" ? (
                        <Text style={styles.error}>{message}</Text>
                    ) : (
                        <>
                            <Text style={styles.currentGrade}>
                                {isPredicted ? "Predicted Overall Grade" : "Overall Grade"}: {grade}
                            </Text>
                            {message && (
                                <Text style={styles.trustworthiness}>
                                    {message}
                                </Text>
                            )}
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
                                        Pass Probability: {probabilityAnalysis.passProbability.toFixed(1)}%
                                    </Text>
                                    <Text style={styles.gradeNeeded}>
                                        Grade needed to pass: {probabilityAnalysis.gradeNeededToPass.toFixed(1)}%
                                    </Text>
                                    <Text style={[styles.riskLevel, { color: probabilityAnalysis.riskLevel === 'LOW' ? '#22c55e' : probabilityAnalysis.riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444' }]}>
                                        Risk Level: {probabilityAnalysis.riskLevel}
                                    </Text>
                                    <Text style={styles.confidence}>
                                        Confidence: {probabilityAnalysis.confidence}
                                    </Text>
                                </View>
                            )}

                            {/* What-If Scenarios Button */}
                            <Pressable
                                style={[styles.dropButton, { backgroundColor: showWhatIfScenarios ? '#f59e0b' : '#007AFF' }]}
                                onPress={() => setShowWhatIfScenarios(!showWhatIfScenarios)}
                            >
                                <Text style={styles.dropButtonText}>
                                    {showWhatIfScenarios ? "Hide What-If Scenarios" : "What-If Scenarios"}
                                </Text>
                            </Pressable>

                            {/* What-If Scenarios Section */}
                            {showWhatIfScenarios && (
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>What-If Scenarios</Text>

                                    {/* Scenario Result Display */}
                                    <View style={styles.scenarioResultContainer}>
                                        <Text style={styles.scenarioResultTitle}>Scenario Overall Grade:</Text>
                                        <Text style={styles.scenarioResultGrade}>
                                            {scenarioResult.grade}%
                                            {scenarioResult.isPredicted && (
                                                <Text style={styles.scenarioResultPredicted}> (Predicted)</Text>
                                            )}
                                        </Text>
                                        {scenarioResult.trustworthiness && (
                                            <Text style={styles.scenarioResultTrust}>
                                                Trustworthiness: {scenarioResult.trustworthiness}
                                            </Text>
                                        )}
                                    </View>

                                    {/* Grade Sliders */}
                                    <View style={styles.slidersContainer}>
                                        {scenarioEvaluations.map((evaluation, index) => (
                                            <View key={index} style={styles.sliderRow}>
                                                <View style={styles.sliderHeader}>
                                                    <Text style={styles.evaluationName}>
                                                        {evaluation.evaluation}
                                                    </Text>
                                                    <Text style={styles.evaluationWeight}>
                                                        ({evaluation.weight}%)
                                                    </Text>
                                                </View>

                                                <View style={styles.sliderControls}>
                                                    <Slider
                                                        style={styles.slider}
                                                        minimumValue={0}
                                                        maximumValue={100}
                                                        value={parseFloat(evaluation.grade) || 0}
                                                        onValueChange={(value) => updateScenarioGrade(index, value.toFixed(1))}
                                                        minimumTrackTintColor="#007AFF"
                                                        maximumTrackTintColor="#d3d3d3"
                                                        thumbTintColor="#007AFF"
                                                    />
                                                    <TextInput
                                                        style={styles.gradeInput}
                                                        value={evaluation.grade || ""}
                                                        onChangeText={(text) => {
                                                            const numericValue = parseFloat(text);
                                                            if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 100) {
                                                                updateScenarioGrade(index, text);
                                                            } else if (text === "") {
                                                                updateScenarioGrade(index, "");
                                                            }
                                                        }}
                                                        keyboardType="numeric"
                                                        placeholder="0"
                                                    />
                                                    <Text style={styles.percentSymbol}>%</Text>
                                                </View>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            )}

                            {/* Minimum Effort Button */}
                            <Pressable
                                style={[styles.dropButton, { backgroundColor: showMinimumEffort ? '#8b5cf6' : '#007AFF' }]}
                                onPress={() => setShowMinimumEffort(!showMinimumEffort)}
                            >
                                <Text style={styles.dropButtonText}>
                                    {showMinimumEffort ? "Hide Grade Targets" : "Grade Target Calculator"}
                                </Text>
                            </Pressable>

                            {/* Minimum Effort Scenarios Section */}
                            {showMinimumEffort && (
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Grade Target Calculator</Text>

                                    {minimumEffortAnalysis.scenarios.length > 0 ? (
                                        <View style={styles.effortContainer}>
                                            <View style={styles.effortHeader}>
                                                <Text style={styles.effortHeaderText}>
                                                    Current Progress: {minimumEffortAnalysis.currentGrade.toFixed(1)}%
                                                </Text>
                                                <Text style={styles.effortSubheader}>
                                                    {minimumEffortAnalysis.remainingWeight.toFixed(0)}% of grade remaining
                                                </Text>
                                            </View>

                                            {minimumEffortAnalysis.scenarios.map((scenario, index) => (
                                                <View key={index} style={[
                                                    styles.effortScenario,
                                                    {
                                                        backgroundColor: scenario.isAchievable ?
                                                            (scenario.effort === "MINIMAL" ? "#f0f9f0" :
                                                             scenario.effort === "LOW" ? "#f8f9fa" :
                                                             scenario.effort === "MODERATE" ? "#fff8e1" :
                                                             scenario.effort === "HIGH" ? "#fef0f0" : "#f3e5f5") :
                                                            "#f5f5f5"
                                                    }
                                                ]}>
                                                    <View style={styles.effortScenarioHeader}>
                                                        <Text style={styles.effortTarget}>{scenario.targetLabel}</Text>
                                                        <Text style={[
                                                            styles.effortLevel,
                                                            {
                                                                color: !scenario.isAchievable ? "#666" :
                                                                       scenario.effort === "MINIMAL" ? "#22c55e" :
                                                                       scenario.effort === "LOW" ? "#3b82f6" :
                                                                       scenario.effort === "MODERATE" ? "#f59e0b" :
                                                                       scenario.effort === "HIGH" ? "#ef4444" : "#8b5cf6"
                                                            }
                                                        ]}>
                                                            {scenario.effort}
                                                        </Text>
                                                    </View>
                                                    <Text style={[
                                                        styles.effortMessage,
                                                        { color: scenario.isAchievable ? "#333" : "#666" }
                                                    ]}>
                                                        {scenario.message}
                                                    </Text>
                                                    {scenario.isAchievable && scenario.requiredGrade >= 0 && (
                                                        <Text style={styles.effortDetail}>
                                                            Required average: {scenario.requiredGrade.toFixed(1)}%
                                                        </Text>
                                                    )}
                                                </View>
                                            ))}
                                        </View>
                                    ) : (
                                        <Text style={styles.comingSoon}>
                                            Enter evaluation weights to see grade targets
                                        </Text>
                                    )}
                                </View>
                            )}

                            {/* Should I Drop This Class Button */}
                            <Pressable
                                style={[styles.dropButton, showDropAnalysis && styles.dropButtonActive]}
                                onPress={() => setShowDropAnalysis(!showDropAnalysis)}
                            >
                                <Text style={[styles.dropButtonText, showDropAnalysis && styles.dropButtonTextActive]}>
                                    {showDropAnalysis ? "Hide Drop Analysis" : "Should I drop this class?"}
                                </Text>
                            </Pressable>

                            {/* Comprehensive Drop Analysis */}
                            {showDropAnalysis && (
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Comprehensive Drop Analysis</Text>

                                {comprehensiveAnalysis ? (
                                    <View style={styles.dropAnalysisContainer}>
                                        {/* Decision & Confidence */}
                                        <View style={styles.decisionContainer}>
                                            <Text style={[
                                                styles.decisionText,
                                                { color: comprehensiveAnalysis.decision === 'DROP' ? '#ef4444' : '#22c55e' }
                                            ]}>
                                                Recommendation: {comprehensiveAnalysis.decision}
                                            </Text>
                                            <Text style={styles.confidenceText}>
                                                Confidence: {comprehensiveAnalysis.confidence.toFixed(0)}%
                                            </Text>
                                        </View>

                                        {/* Factor Breakdown */}
                                        <View style={styles.factorsContainer}>
                                            <Text style={styles.factorsTitle}>Analysis Factors</Text>

                                            <View style={styles.factorItem}>
                                                <View style={styles.factorHeader}>
                                                    <Text style={styles.factorName}>📊 GPA Impact</Text>
                                                    <Text style={[
                                                        styles.factorImpact,
                                                        { color: comprehensiveAnalysis.factors.gpaImpact.impact === 'POSITIVE' ? '#22c55e' :
                                                                comprehensiveAnalysis.factors.gpaImpact.impact === 'NEGATIVE' ? '#ef4444' : '#666' }
                                                    ]}>
                                                        {comprehensiveAnalysis.factors.gpaImpact.impact}
                                                    </Text>
                                                </View>
                                                <Text style={styles.factorDetail}>
                                                    Term: {comprehensiveAnalysis.factors.gpaImpact.termChange >= 0 ? '+' : ''}{comprehensiveAnalysis.factors.gpaImpact.termChange.toFixed(2)}
                                                    {', '}Cumulative: {comprehensiveAnalysis.factors.gpaImpact.cumulativeChange >= 0 ? '+' : ''}{comprehensiveAnalysis.factors.gpaImpact.cumulativeChange.toFixed(2)}
                                                </Text>
                                            </View>

                                            <View style={styles.factorItem}>
                                                <View style={styles.factorHeader}>
                                                    <Text style={styles.factorName}>📅 Course Availability</Text>
                                                    <Text style={[
                                                        styles.factorImpact,
                                                        { color: comprehensiveAnalysis.factors.courseOffering.impact === 'POSITIVE' ? '#22c55e' :
                                                                comprehensiveAnalysis.factors.courseOffering.impact === 'NEGATIVE' ? '#ef4444' : '#666' }
                                                    ]}>
                                                        {comprehensiveAnalysis.factors.courseOffering.impact}
                                                    </Text>
                                                </View>
                                                <Text style={styles.factorDetail}>
                                                    Next offered: {comprehensiveAnalysis.factors.courseOffering.nextOffering}
                                                    {comprehensiveAnalysis.factors.courseOffering.isOncePerYear && ' (Once/year)'}
                                                </Text>
                                            </View>

                                            <View style={styles.factorItem}>
                                                <View style={styles.factorHeader}>
                                                    <Text style={styles.factorName}>🔗 Prerequisites</Text>
                                                    <Text style={[
                                                        styles.factorImpact,
                                                        { color: comprehensiveAnalysis.factors.prerequisiteChain.impact === 'POSITIVE' ? '#22c55e' :
                                                                comprehensiveAnalysis.factors.prerequisiteChain.impact === 'NEGATIVE' ? '#ef4444' : '#666' }
                                                    ]}>
                                                        {comprehensiveAnalysis.factors.prerequisiteChain.impact}
                                                    </Text>
                                                </View>
                                                <Text style={styles.factorDetail}>
                                                    Blocked courses: {comprehensiveAnalysis.factors.prerequisiteChain.blockedCourses}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Pros and Cons */}
                                        <View style={styles.prosConsContainer}>
                                            <View style={styles.prosSection}>
                                                <Text style={styles.prosTitle}>✅ Pros</Text>
                                                {comprehensiveAnalysis.pros.map((pro, index) => (
                                                    <Text key={index} style={styles.proText}>• {pro}</Text>
                                                ))}
                                            </View>

                                            <View style={styles.consSection}>
                                                <Text style={styles.consTitle}>❌ Cons</Text>
                                                {comprehensiveAnalysis.cons.map((con, index) => (
                                                    <Text key={index} style={styles.conText}>• {con}</Text>
                                                ))}
                                            </View>
                                        </View>
                                    </View>
                                ) : (
                                    <Text style={styles.comingSoon}>Loading comprehensive analysis...</Text>
                                )}
                            </View>
                            )}
                        </>
                    )}
                </View>
            </ScrollView>

            {/* Info Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showInfoModal}
                onRequestClose={closeModal}
            >
                <Animated.View
                    style={[
                        styles.modalOverlay,
                        { opacity: backdropOpacity }
                    ]}
                >
                    <Pressable
                        style={styles.modalOverlayPressable}
                        onPress={closeModal}
                    />
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: modalTranslateY }]
                            }
                        ]}
                    >
                        {/* Modal Handle Area - with swipe to dismiss */}
                        <View
                            style={styles.modalHandleArea}
                            {...handlePanResponder.panHandlers}
                        >
                            {/* Visual Handle - small gray bar */}
                            <View style={styles.modalHandle} />
                        </View>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Analytics Explained</Text>
                            <Pressable
                                style={styles.modalCloseButton}
                                onPress={closeModal}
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
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    headerContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        paddingHorizontal: 10,
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
    },
    infoButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: "#f0f0f0",
    },
    infoIcon: {
        fontSize: 18,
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
        marginBottom: 20,
        paddingHorizontal: 10,
        textAlign: "center",
        lineHeight: 28,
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
    dropAnalysisContainer: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    scenarioSection: {
        marginBottom: 15,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e9ecef",
    },
    scenarioTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8,
    },
    scenarioDetail: {
        fontSize: 14,
        color: "#555",
        marginBottom: 4,
        lineHeight: 20,
    },
    impactIndicator: {
        fontSize: 12,
        fontWeight: "600",
    },
    recommendationSection: {
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: "#ddd",
        marginTop: 5,
    },
    recommendationTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 6,
    },
    recommendationText: {
        fontSize: 14,
        fontWeight: "600",
        textAlign: "center",
    },
    dropButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        marginVertical: 15,
        alignItems: "center",
    },
    dropButtonActive: {
        backgroundColor: "#ef4444",
    },
    dropButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    dropButtonTextActive: {
        color: "#fff",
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
        backgroundColor: "#ccc",
        borderRadius: 2,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    modalCloseButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: "#f0f0f0",
    },
    modalCloseText: {
        fontSize: 16,
        color: "#666",
        fontWeight: "bold",
    },
    explanationSection: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    explanationTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8,
    },
    explanationText: {
        fontSize: 14,
        color: "#666",
        lineHeight: 20,
    },
    calculationNote: {
        backgroundColor: "#f8f9fa",
        padding: 20,
        margin: 15,
        borderRadius: 10,
    },
    calculationTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8,
    },
    calculationText: {
        fontSize: 14,
        color: "#666",
        lineHeight: 20,
    },
    scenarioResultContainer: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#e9ecef",
        alignItems: "center",
    },
    scenarioResultTitle: {
        fontSize: 14,
        color: "#666",
        marginBottom: 5,
    },
    scenarioResultGrade: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#007AFF",
    },
    scenarioResultPredicted: {
        fontSize: 14,
        color: "#666",
        fontWeight: "normal",
    },
    scenarioResultTrust: {
        fontSize: 12,
        color: "#666",
        marginTop: 5,
    },
    slidersContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    sliderRow: {
        marginBottom: 20,
    },
    sliderHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    evaluationName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    evaluationWeight: {
        fontSize: 14,
        color: "#666",
    },
    sliderControls: {
        flexDirection: "row",
        alignItems: "center",
    },
    slider: {
        flex: 1,
        height: 40,
        marginRight: 15,
    },
    gradeInput: {
        width: 60,
        height: 40,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 6,
        textAlign: "center",
        fontSize: 16,
        backgroundColor: "#fff",
    },
    percentSymbol: {
        fontSize: 16,
        color: "#666",
        marginLeft: 5,
    },
    decisionContainer: {
        backgroundColor: "#f8f9fa",
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#e9ecef",
    },
    decisionText: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 8,
    },
    confidenceText: {
        fontSize: 16,
        color: "#666",
        fontWeight: "600",
    },
    factorsContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    factorsTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 15,
        textAlign: "center",
    },
    factorItem: {
        marginBottom: 15,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    factorHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 5,
    },
    factorName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    factorImpact: {
        fontSize: 14,
        fontWeight: "bold",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: "#f0f0f0",
    },
    factorDetail: {
        fontSize: 14,
        color: "#666",
        marginTop: 2,
    },
    prosConsContainer: {
        flexDirection: "row",
        gap: 15,
    },
    prosSection: {
        flex: 1,
        backgroundColor: "#f0f9f0",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#d4edda",
    },
    consSection: {
        flex: 1,
        backgroundColor: "#fef0f0",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#f5c6cb",
    },
    prosTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#155724",
        marginBottom: 10,
    },
    consTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#721c24",
        marginBottom: 10,
    },
    proText: {
        fontSize: 14,
        color: "#155724",
        marginBottom: 5,
        lineHeight: 18,
    },
    conText: {
        fontSize: 14,
        color: "#721c24",
        marginBottom: 5,
        lineHeight: 18,
    },
    effortContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: "#e9ecef",
    },
    effortHeader: {
        backgroundColor: "#f8f9fa",
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        alignItems: "center",
    },
    effortHeaderText: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 5,
    },
    effortSubheader: {
        fontSize: 14,
        color: "#666",
    },
    effortScenario: {
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#e0e0e0",
    },
    effortScenarioHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 5,
    },
    effortTarget: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    effortLevel: {
        fontSize: 12,
        fontWeight: "bold",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: "rgba(255,255,255,0.8)",
    },
    effortMessage: {
        fontSize: 14,
        marginBottom: 3,
    },
    effortDetail: {
        fontSize: 12,
        color: "#666",
        fontStyle: "italic",
    },
});