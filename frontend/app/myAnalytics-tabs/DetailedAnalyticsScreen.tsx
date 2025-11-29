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
import { MaterialIcons, Ionicons } from "@expo/vector-icons";

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
import { useUser } from "../../services/UserContext";
import { router, useLocalSearchParams } from "expo-router";
import {
    loadEvaluations,
    fetchCurrentClasses,
    calculateCurrentGradeAPI,
    calculateAdvancedGradeAPI,
    calculateDropClassImpactAPI,
    calculateComprehensiveDropAnalysisAPI,
    calculateAdvancedDropAnalysisAPI,
    calculateMinimumEffortScenariosAPI,
    calculateSimpleScenario,
    CurrentClass,
    ComprehensiveDropAnalysis,
    MinimumEffortAnalysis,
} from "../../services/addGradesService";

import GradePredictionCard from "../../components/analytics/GradePredictionCard";
import WhatIfScenariosCard from "../../components/analytics/WhatIfScenariosCard";
import GradeTargetCard from "../../components/analytics/GradeTargetCard";
import DropAnalysisCard from "../../components/analytics/DropAnalysisCard";
import CustomBackButton from "../../components/CustomBackButton";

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
    const [isNerdMode, setIsNerdMode] = useState<boolean>(false);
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
                        const result = await calculateAdvancedGradeAPI(studentID, evaluations);
                        console.log('DetailedAnalyticsScreen: Setting grade result:', result);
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
                        console.log('DetailedAnalyticsScreen: About to calculate minimum effort with evaluations:', evaluations);
                        const result = await calculateMinimumEffortScenariosAPI(studentID, evaluations);
                        console.log('DetailedAnalyticsScreen: Received analysis result:', result);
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

    // Calculate scenario result using simple weighted average
    useEffect(() => {
        const calculateScenarioResult = () => {
            if (scenarioEvaluations.length > 0) {
                try {
                    const result = calculateSimpleScenario(scenarioEvaluations);
                    setScenarioResult({
                        grade: result.grade,
                        isPredicted: false, // Scenarios are always actual calculations, not predictions
                        message: result.message,
                        trustworthiness: undefined // No trustworthiness for hypothetical scenarios
                    });
                } catch (error) {
                    console.error("Error calculating scenario result:", error);
                    setScenarioResult({
                        grade: "Error",
                        isPredicted: false,
                        message: "Failed to calculate scenario"
                    });
                }
            } else {
                setScenarioResult(null);
            }
        };

        calculateScenarioResult();
    }, [scenarioEvaluations]);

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
                <CustomBackButton text="Class Analytics" />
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
            <View style={styles.headerRow}>
                <CustomBackButton text="Class Analytics" />
                <Pressable
                    style={styles.infoButton}
                    onPress={openInfoModal}
                >
                    <MaterialIcons name="info" size={28} color="#0B335E" />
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
                                style={[styles.actionButton, { backgroundColor: '#02B3CE' }]}
                                onPress={openWhatIfModal}
                            >
                                <MaterialIcons name="psychology" size={20} color="#fff" style={styles.actionIcon} />
                                <Text style={styles.actionButtonText}>What-If Scenarios</Text>
                            </Pressable>

                            <Pressable
                                style={[styles.actionButton, { backgroundColor: '#BBCD20' }]}
                                onPress={openTargetsModal}
                            >
                                <MaterialIcons name="track-changes" size={20} color="#fff" style={styles.actionIcon} />
                                <Text style={styles.actionButtonText}>Grade Target Calculator</Text>
                            </Pressable>

                            <Pressable
                                style={[styles.actionButton, { backgroundColor: '#DA2881' }]}
                                onPress={openDropModal}
                            >
                                <MaterialIcons name="warning" size={20} color="#fff" style={styles.actionIcon} />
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

                        <View style={styles.toggleContainer}>
                            <Text style={[styles.toggleLabel, !isNerdMode && styles.toggleLabelActive]}>For Everyone</Text>
                            <Pressable
                                style={styles.toggleSwitch}
                                onPress={() => setIsNerdMode(!isNerdMode)}
                            >
                                <View style={[
                                    styles.toggleThumb,
                                    isNerdMode && styles.toggleThumbActive
                                ]} />
                            </Pressable>
                            <Text style={[styles.toggleLabel, isNerdMode && styles.toggleLabelActive]}>For Nerds</Text>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {isNerdMode ? (
                                // Technical explanations
                                <>
                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Advanced Data Analytics System</Text>
                                        <Text style={styles.explanationText}>
                                            This system implements sophisticated statistical algorithms from machine learning,
                                            decision science, and information theory to provide genuinely advanced academic predictions.
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Bayesian Grade Prediction Engine</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Algorithm: Beta-Binomial Conjugate Prior{'\n'}</Text>
                                            Uses Bayesian inference with education research priors (μ=70.5%, σ=15.2%) from
                                            meta-analysis of college performance. Calculates posterior distribution using Beta(α,β)
                                            parameters updated with observed grades weighted by assessment reliability coefficients.{'\n\n'}
                                            <Text style={styles.formulaText}>Formula: P(grade|data) = Beta(α+successes, β+failures){'\n'}</Text>
                                            Where α=12.2, β=5.8 from educational psychology research.
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Monte Carlo Simulation</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Algorithm: 10,000-Scenario Simulation{'\n'}</Text>
                                            Generates probability distributions using Marsaglia-Tsang Gamma sampling and Box-Muller
                                            normal distribution transform. Calculates confidence intervals, skewness, kurtosis,
                                            and percentile distributions for comprehensive uncertainty quantification.{'\n\n'}
                                            <Text style={styles.formulaText}>Gamma(shape): d = shape-1/3, c = 1/√(9d){'\n'}</Text>
                                            <Text style={styles.formulaText}>Beta sampling: Γ₁/(Γ₁+Γ₂) where Γ₁,Γ₂ ~ Gamma</Text>
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Information-Theoretic Trustworthiness</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Algorithm: Shannon Entropy + Statistical Power{'\n'}</Text>
                                            Measures data uncertainty using Shannon entropy H = -Σ(p log₂(p)) across grade bins,
                                            combined with statistical power analysis and temporal weighting with exponential decay.{'\n\n'}
                                            <Text style={styles.formulaText}>Components:{'\n'}</Text>
                                            • Information content: H/H_max × 100{'\n'}
                                            • Sample power: 1 - exp(-effect²×n/2){'\n'}
                                            • Assessment quality: Reliability coefficients{'\n'}
                                            • Temporal relevance: Exponential decay weighting
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>TOPSIS Multi-Criteria Decision Analysis</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Algorithm: Technique for Order Preference by Similarity{'\n'}</Text>
                                            For drop class recommendations using normalized decision matrix with criteria:
                                            GPA impact (40%), schedule flexibility (20%), prerequisite chain (25%), workload (15%).{'\n\n'}
                                            <Text style={styles.formulaText}>Steps:{'\n'}</Text>
                                            1. Normalize: xᵢⱼ/√(Σxᵢⱼ²){'\n'}
                                            2. Weight: vᵢⱼ = wⱼ × xᵢⱼ{'\n'}
                                            3. Ideal solutions: A⁺ = max(vᵢⱼ), A⁻ = min(vᵢⱼ){'\n'}
                                            4. Distance: d⁺ = √Σ(vᵢⱼ-A⁺)²{'\n'}
                                            5. Closeness: Cᵢ = d⁻/(d⁺+d⁻)
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Value at Risk (VaR) Assessment</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Algorithm: Financial Risk Models Adapted for Academia{'\n'}</Text>
                                            Calculates VaR₉₅ and Conditional VaR using percentile-based risk measures from
                                            Monte Carlo simulation results. Provides downside risk analysis and Sharpe ratio
                                            for risk-adjusted performance evaluation.{'\n\n'}
                                            <Text style={styles.formulaText}>CVaR = E[X | X ≤ VaRα] where α = confidence level</Text>
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Assessment Reliability Weighting</Text>
                                        <Text style={styles.explanationText}>
                                            <Text style={styles.algorithmName}>Research-Based Coefficients:{'\n'}</Text>
                                            • Final Exam: 0.92 (highest predictive power){'\n'}
                                            • Midterm: 0.85 (high reliability){'\n'}
                                            • Tests: 0.72 (medium-high){'\n'}
                                            • Assignments: 0.45 (low early prediction){'\n\n'}
                                            These coefficients weight the contribution of each assessment type in the
                                            Bayesian posterior calculation based on educational psychology research.
                                        </Text>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <Text style={styles.explanationTitle}>Sheridan 50/50 Rule Validation</Text>
                                        <Text style={styles.explanationText}>
                                            Institutional policy requiring ≥50% in both exam components (midterm/final)
                                            AND other work (assignments/tests) regardless of overall average. System validates
                                            this constraint and flags violations with detailed component analysis.
                                        </Text>
                                    </View>
                                </>
                            ) : (
                                // Simple explanations
                                <>
                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="auto-awesome" size={20} color="#1e40af" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Smart Grade Prediction</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Combines your grades with patterns from thousands of students</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• More accurate than simple averages</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Prediction improves as you add more grades</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <Ionicons name="analytics" size={20} color="#059669" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Confidence Analysis</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Runs 10,000 "what-if" scenarios</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Shows range of possible outcomes</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Helps you plan for worst-case scenarios</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="verified" size={20} color="#7c3aed" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Trustworthiness Score</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Measures how much to trust the prediction</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Based on amount of data entered</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Higher with more consistent grades</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="school" size={20} color="#dc2626" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Drop Class Analysis</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Considers GPA impact and lost credits</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Analyzes scheduling and prerequisite effects</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Provides mathematical recommendation</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="warning" size={20} color="#ea580c" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Risk Assessment</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Uses financial risk management techniques</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Calculates "worst case scenario" grades</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Helps you prepare for unlucky outcomes</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="balance" size={20} color="#0891b2" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Assessment Weighting</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Exams are better predictors than assignments</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Weights based on education research</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Different assessment types have different reliability</Text>
                                        </View>
                                    </View>

                                    <View style={styles.explanationSection}>
                                        <View style={styles.explanationTitleContainer}>
                                            <MaterialIcons name="rule" size={20} color="#be185d" style={styles.explanationIcon} />
                                            <Text style={styles.explanationTitle}>Sheridan 50/50 Rule</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Need ≥50% in both exams AND other work</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Applies regardless of overall average</Text>
                                        </View>
                                        <View style={styles.bulletPoint}>
                                            <Text style={styles.bulletText}>• Warns you if at risk of violation</Text>
                                        </View>
                                    </View>
                                </>
                            )}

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
        backgroundColor: "#f2f2f7",
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingRight: 16,
        marginBottom: 16,
    },
    infoButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#ffffff",
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: "#e2e8f0",
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 20,
        paddingHorizontal: 16,
        textAlign: "center",
        lineHeight: 28,
        color: "#0B335E",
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
        marginTop: 4,
    },
    actionIcon: {
        marginBottom: 2,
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
        color: "#0B335E",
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
        color: "#0B335E",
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
    algorithmName: {
        fontWeight: "bold",
        color: "#02B3CE",
        fontSize: 14,
    },
    formulaText: {
        fontFamily: "monospace",
        color: "#059669",
        fontSize: 13,
        fontWeight: "500",
    },
    modalScrollContent: {
        padding: 16,
    },
    toggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    toggleLabel: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: '500',
    },
    toggleLabelActive: {
        color: '#02B3CE',
        fontWeight: 'bold',
    },
    toggleSwitch: {
        width: 50,
        height: 28,
        backgroundColor: '#e2e8f0',
        borderRadius: 14,
        marginHorizontal: 12,
        justifyContent: 'center',
        padding: 2,
    },
    toggleThumb: {
        width: 24,
        height: 24,
        backgroundColor: '#fff',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    toggleThumbActive: {
        alignSelf: 'flex-end',
        backgroundColor: '#02B3CE',
    },
    explanationTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    explanationIcon: {
        marginRight: 8,
    },
    bulletPoint: {
        marginBottom: 6,
        paddingLeft: 8,
    },
    bulletText: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 20,
    },
});