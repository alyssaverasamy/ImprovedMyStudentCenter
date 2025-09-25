// Created by Michael Werbowy
// Used by AddGradesScreen
// Handles AsyncStorage, Fetches current classes from DB, Calculates current grades, navigates between class cards

import AsyncStorage from "@react-native-async-storage/async-storage";
import Axios from "axios";
import { api } from "../constants/apiLinks";
import { calculatePassFailProbability, ProbabilityResult } from "./probabilityService";

export type Evaluation = {
    evaluation: string;
    weight: string;
    grade?: string; // Optional in case grade has not been received yet
};

export type CurrentClass = {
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
    midterm: Evaluation;
    final: Evaluation;
    tests: Evaluation[];
    assignments: Evaluation[];
};

export type DropImpactAnalysis = {
    currentScenario: {
        predictedClassGrade: string;
        termGPA: number;
        cumulativeGPA: number;
    };
    dropScenario: {
        termGPA: number;
        cumulativeGPA: number;
        creditHoursLost: number;
    };
    impact: {
        termGPAChange: number;
        cumulativeGPAChange: number;
        recommendation: string;
    };
};

export type ComprehensiveDropAnalysis = {
    decision: "DROP" | "KEEP";
    confidence: number;
    factors: {
        gpaImpact: {
            termChange: number;
            cumulativeChange: number;
            weight: number;
            impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
        };
        courseOffering: {
            nextOffering: string;
            isOncePerYear: boolean;
            graduationDelay: number;
            weight: number;
            impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
        };
        prerequisiteChain: {
            dependentCourses: string[];
            blockedCourses: number;
            cascadeDelay: number;
            weight: number;
            impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
        };
        creditImpact: {
            creditsLost: number;
            weight: number;
            impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
        };
    };
    pros: string[];
    cons: string[];
};

export type MinimumEffortScenario = {
    target: number;
    targetLabel: string;
    isAchievable: boolean;
    requiredGrade: number;
    remainingWeight: number;
    effort: "MINIMAL" | "LOW" | "MODERATE" | "HIGH" | "EXTREME";
    message: string;
};

export type MinimumEffortAnalysis = {
    scenarios: MinimumEffortScenario[];
    currentGrade: number;
    remainingEvaluations: Evaluation[];
};

// Convert numerical grade to GPA points (Sheridan scale)
const convertToGradePoint = (numericalGrade: number): number => {
    if (numericalGrade >= 95) return 4.0;
    if (numericalGrade >= 85) return 3.8;
    if (numericalGrade >= 80) return 3.6;
    if (numericalGrade >= 75) return 3.3;
    if (numericalGrade >= 70) return 3.0;
    if (numericalGrade >= 65) return 2.5;
    if (numericalGrade >= 60) return 2.0;
    if (numericalGrade >= 55) return 1.5;
    if (numericalGrade >= 50) return 1.0;
    return 0.0;
};

// Calculate drop class impact analysis
export const calculateDropClassImpact = async (
    currentClasses: CurrentClass[],
    targetClassIndex: number,
    studentID: string
): Promise<DropImpactAnalysis> => {
    const targetClass = currentClasses[targetClassIndex];
    const otherClasses = currentClasses.filter((_, index) => index !== targetClassIndex);

    // Calculate current scenario (with target class)
    const targetEvaluations = [
        targetClass.midterm,
        targetClass.final,
        ...targetClass.tests,
        ...targetClass.assignments
    ].filter(Boolean);

    const { grade: predictedGrade } = calculateCurrentGrade(targetEvaluations);
    const predictedClassGrade = predictedGrade === "N/A" ? 0 : parseFloat(predictedGrade);

    // Assume 3 credit hours per class (standard)
    const creditHours = 3;

    // Calculate term GPA with all classes
    let totalGradePoints = 0;
    let totalCreditHours = 0;
    let validClassCount = 0;

    // Add target class to calculations
    if (predictedClassGrade > 0) {
        totalGradePoints += convertToGradePoint(predictedClassGrade) * creditHours;
        totalCreditHours += creditHours;
        validClassCount++;
    }

    // Add other classes
    otherClasses.forEach(classItem => {
        const evaluations = [
            classItem.midterm,
            classItem.final,
            ...classItem.tests,
            ...classItem.assignments
        ].filter(Boolean);

        const { grade } = calculateCurrentGrade(evaluations);
        const classGrade = grade === "N/A" ? 0 : parseFloat(grade);

        if (classGrade > 0) {
            totalGradePoints += convertToGradePoint(classGrade) * creditHours;
            totalCreditHours += creditHours;
            validClassCount++;
        }
    });

    const currentTermGPA = totalCreditHours > 0 ? totalGradePoints / totalCreditHours : 0;

    // Calculate drop scenario (without target class)
    let dropGradePoints = 0;
    let dropCreditHours = 0;
    let dropValidCount = 0;

    otherClasses.forEach(classItem => {
        const evaluations = [
            classItem.midterm,
            classItem.final,
            ...classItem.tests,
            ...classItem.assignments
        ].filter(Boolean);

        const { grade } = calculateCurrentGrade(evaluations);
        const classGrade = grade === "N/A" ? 0 : parseFloat(grade);

        if (classGrade > 0) {
            dropGradePoints += convertToGradePoint(classGrade) * creditHours;
            dropCreditHours += creditHours;
            dropValidCount++;
        }
    });

    const dropTermGPA = dropCreditHours > 0 ? dropGradePoints / dropCreditHours : 0;

    // Fetch historical GPA data to calculate proper cumulative GPA
    let currentCumulativeGPA = 0;
    let dropCumulativeGPA = 0;

    try {
        const response = await Axios.get(`${api}/student/${studentID}/gpa/all`);
        const historicalTerms = response.data || [];

        // Calculate cumulative GPA including current term (current scenario)
        let cumulativeGradePoints = 0;
        let cumulativeCreditHours = 0;

        // Add historical terms
        historicalTerms.forEach((term: any) => {
            // Estimate credit hours per term (3 credits * number of courses, assume 5 courses per term)
            const termCredits = 15; // Simplified assumption
            const termGradePoints = term.term_gpa * termCredits;
            cumulativeGradePoints += termGradePoints;
            cumulativeCreditHours += termCredits;
        });

        // Add current term with target class (current scenario)
        if (totalCreditHours > 0) {
            cumulativeGradePoints += totalGradePoints;
            cumulativeCreditHours += totalCreditHours;
        }
        currentCumulativeGPA = cumulativeCreditHours > 0 ? cumulativeGradePoints / cumulativeCreditHours : 0;

        // Calculate cumulative GPA for drop scenario
        let dropCumulativeGradePoints = 0;
        let dropCumulativeCreditHours = 0;

        // Add historical terms (same as before)
        historicalTerms.forEach((term: any) => {
            const termCredits = 15;
            const termGradePoints = term.term_gpa * termCredits;
            dropCumulativeGradePoints += termGradePoints;
            dropCumulativeCreditHours += termCredits;
        });

        // Add current term without target class (drop scenario)
        if (dropCreditHours > 0) {
            dropCumulativeGradePoints += dropGradePoints;
            dropCumulativeCreditHours += dropCreditHours;
        }
        dropCumulativeGPA = dropCumulativeCreditHours > 0 ? dropCumulativeGradePoints / dropCumulativeCreditHours : 0;

    } catch (error) {
        console.error("Error fetching historical GPA data:", error);
        // Fallback to term GPA if historical data unavailable
        currentCumulativeGPA = currentTermGPA;
        dropCumulativeGPA = dropTermGPA;
    }

    // Calculate impact
    const termGPAChange = dropTermGPA - currentTermGPA;
    const cumulativeGPAChange = dropCumulativeGPA - currentCumulativeGPA;

    // Generate recommendation
    let recommendation = "";
    if (termGPAChange > 0.1) {
        recommendation = "Consider dropping - would improve GPA";
    } else if (termGPAChange < -0.1) {
        recommendation = "Keep class - dropping would hurt GPA";
    } else {
        recommendation = "Minimal impact either way";
    }

    return {
        currentScenario: {
            predictedClassGrade: predictedGrade,
            termGPA: Math.round(currentTermGPA * 100) / 100,
            cumulativeGPA: Math.round(currentCumulativeGPA * 100) / 100,
        },
        dropScenario: {
            termGPA: Math.round(dropTermGPA * 100) / 100,
            cumulativeGPA: Math.round(dropCumulativeGPA * 100) / 100,
            creditHoursLost: creditHours,
        },
        impact: {
            termGPAChange: Math.round(termGPAChange * 100) / 100,
            cumulativeGPAChange: Math.round(cumulativeGPAChange * 100) / 100,
            recommendation,
        },
    };
};

// Generate storage key for AsyncStorage
const getStorageKey = (studentID: string) => `evaluations_${studentID}`;

// Load evaluations from AsyncStorage or fetch if not available
export const loadEvaluations = async (
    studentID: string,
    fetchCurrentClasses: () => Promise<CurrentClass[]>
): Promise<CurrentClass[]> => {
    try {
        const storedData = await AsyncStorage.getItem(getStorageKey(studentID));
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            // Ensure all classes have midterm and final initialized
            return parsedData.map((classData: any) => ({
                ...classData,
                midterm: classData.midterm || {
                    evaluation: "Midterm",
                    weight: "",
                    grade: "",
                },
                final: classData.final || {
                    evaluation: "Final Exam",
                    weight: "",
                    grade: "",
                },
            }));
        }
        return await fetchCurrentClasses();
    } catch (err) {
        console.error("Error loading evaluations from storage:", err);
        throw err;
    }
};

// Fetch current classes from the API
export const fetchCurrentClasses = async (studentID: string): Promise<CurrentClass[]> => {
    if (!studentID) {
        throw new Error("Student ID is missing");
    }

    try {
        const response = await Axios.get(`${api}/student/${studentID}/history`);
        const allClasses = response.data?.data || [];

        const currentDate = new Date();
        return allClasses
            .filter((entry: CurrentClass) => {
                const term = entry.class?.term;
                if (!term || !term.start_date || !term.end_date) return false;

                const startDate = new Date(term.start_date);
                const endDate = new Date(term.end_date);

                return currentDate >= startDate && currentDate <= endDate;
            })
            .map((entry: CurrentClass) => ({
                ...entry,
                midterm: {
                    evaluation: "Midterm",
                    weight: "",
                    grade: "",
                },
                final: {
                    evaluation: "Final Exam",
                    weight: "",
                    grade: "",
                },
                tests: [],
                assignments: [],
            }));
    } catch (err) {
        console.error("Error fetching current classes:", err);
        throw new Error("Unable to fetch current semester classes. Please try again later.");
    }
};

// Save evaluations to AsyncStorage
export const saveEvaluations = async (studentID: string, updatedClasses: CurrentClass[]): Promise<void> => {
    try {
        await AsyncStorage.setItem(getStorageKey(studentID), JSON.stringify(updatedClasses));
    } catch (err) {
        console.error("Error saving evaluations to storage:", err);
    }
};

// Validate Sheridan's 50/50 rule
const validate50Rule = (evaluations: Evaluation[]): { isValid: boolean; message?: string; examAvg?: number; otherAvg?: number; overallAvg?: number } => {
    // Separate exams (midterm and final) from other work (tests and assignments)
    const exams = evaluations.filter(evaluation =>
        evaluation.evaluation === "Midterm" || evaluation.evaluation === "Final Exam"
    );
    const otherWork = evaluations.filter(evaluation =>
        evaluation.evaluation !== "Midterm" && evaluation.evaluation !== "Final Exam"
    );

    // Check if we have grades for both categories
    const examGrades = exams.filter(exam => exam.grade && !isNaN(parseFloat(exam.grade)));
    const otherGrades = otherWork.filter(work => work.grade && !isNaN(parseFloat(work.grade)));

    if (examGrades.length === 0 && otherGrades.length === 0) {
        return { isValid: true }; // No grades to validate yet
    }

    // Calculate weighted averages for exams and other work
    let examWeightedSum = 0;
    let examTotalWeight = 0;
    let otherWeightedSum = 0;
    let otherTotalWeight = 0;

    examGrades.forEach(exam => {
        const weight = parseFloat(exam.weight);
        const grade = parseFloat(exam.grade!);
        examWeightedSum += (weight * grade);
        examTotalWeight += weight;
    });

    otherGrades.forEach(work => {
        const weight = parseFloat(work.weight);
        const grade = parseFloat(work.grade!);
        otherWeightedSum += (weight * grade);
        otherTotalWeight += weight;
    });

    const examAvg = examTotalWeight > 0 ? examWeightedSum / examTotalWeight : 0;
    const otherAvg = otherTotalWeight > 0 ? otherWeightedSum / otherTotalWeight : 0;

    // Calculate overall average
    const overallWeightedSum = examWeightedSum + otherWeightedSum;
    const overallTotalWeight = examTotalWeight + otherTotalWeight;
    const overallAvg = overallTotalWeight > 0 ? overallWeightedSum / overallTotalWeight : 0;

    // Apply 50/50 rule validation
    const examsPass = examGrades.length === 0 || examAvg >= 50;
    const otherPass = otherGrades.length === 0 || otherAvg >= 50;
    const overallPass = overallAvg >= 50;

    if (!examsPass) {
        return {
            isValid: false,
            message: `50/50 Rule Violation: Exam average (${examAvg.toFixed(1)}%) must be ≥50%`,
            examAvg,
            otherAvg,
            overallAvg
        };
    }

    if (!otherPass) {
        return {
            isValid: false,
            message: `50/50 Rule Violation: Other work average (${otherAvg.toFixed(1)}%) must be ≥50%`,
            examAvg,
            otherAvg,
            overallAvg
        };
    }

    if (!overallPass) {
        return {
            isValid: false,
            message: `50/50 Rule Violation: Overall average (${overallAvg.toFixed(1)}%) must be ≥50%`,
            examAvg,
            otherAvg,
            overallAvg
        };
    }

    return {
        isValid: true,
        examAvg,
        otherAvg,
        overallAvg
    };
};

// Calculate the current grade with probability analysis
export const calculateCurrentGrade = (
    evaluations: Evaluation[]
): {
    grade: string;
    isPredicted: boolean;
    message?: string;
    trustworthiness?: string;
    probabilityAnalysis?: ProbabilityResult;
    rule50Validation?: { isValid: boolean; message?: string; examAvg?: number; otherAvg?: number; overallAvg?: number };
} => {
    if (evaluations.length === 0) {
        return { grade: "N/A", isPredicted: false, message: "No evaluations available." };
    }

    // Check if all evaluations have weights
    const missingWeights = evaluations.filter(evaluation =>
        !evaluation || !evaluation.weight || evaluation.weight.trim() === "" || isNaN(parseFloat(evaluation.weight))
    );

    if (missingWeights.length > 0) {
        return {
            grade: "N/A",
            isPredicted: false,
            message: "All evaluations must have weights assigned before calculations can be performed."
        };
    }

    let totalWeight = 0;
    let weightedSum = 0;
    let gradeCount = 0;
    let gradeSum = 0;
    let enteredWeight = 0;
    let missingWeight = 0;

    // Calculate total weight, sum of entered grades, and their respective weights
    evaluations.forEach((evaluation) => {
        // Safety check for evaluation object
        if (!evaluation || typeof evaluation !== 'object') {
            console.warn('Invalid evaluation object:', evaluation);
            return;
        }

        const weight = parseFloat(evaluation.weight || "0");
        const grade = evaluation.grade ? parseFloat(evaluation.grade) : NaN;

        if (!isNaN(weight) && weight > 0) {
            totalWeight += weight;
            if (!isNaN(grade)) {
                weightedSum += (weight * grade) / 100;
                gradeCount++;
                gradeSum += grade;
                enteredWeight += weight; // Track weight of entered grades
            } else {
                missingWeight += weight; // Track weight of missing grades
            }
        }
    });

    // Validate total weight
    if (totalWeight !== 100) {
        return {
            grade: "N/A",
            isPredicted: false,
            message: `Weights must total 100%. Current total: ${totalWeight}%`,
        };
    }

    // If all grades are entered, calculate the actual weighted grade
    if (gradeCount === evaluations.length) {
        const probabilityAnalysis = calculatePassFailProbability(evaluations);
        const rule50Validation = validate50Rule(evaluations);
        return {
            grade: weightedSum.toFixed(2),
            isPredicted: false,
            probabilityAnalysis,
            rule50Validation,
        };
    }

    // If at least two grades are entered, calculate the predicted grade
    if (gradeCount >= 2) {
        const gradeAverage = gradeSum / gradeCount;

        // Fill missing grades with the average and calculate the predicted grade
        evaluations.forEach((evaluation) => {
            if (!evaluation.grade) {
                const weight = parseFloat(evaluation.weight || "0");
                weightedSum += (weight * gradeAverage) / 100;
            }
        });

        // Calculate trustworthiness based on the weights of entered and missing grades
        const trustworthinessRatio = enteredWeight / (enteredWeight + missingWeight);
        const trustworthiness = (trustworthinessRatio * 100).toFixed(1); // Convert to percentage

        // Calculate probability analysis for predictions
        const probabilityAnalysis = calculatePassFailProbability(evaluations);
        const rule50Validation = validate50Rule(evaluations);

        return {
            grade: weightedSum.toFixed(1),
            isPredicted: true,
            trustworthiness: `${trustworthiness}%`,
            probabilityAnalysis,
            rule50Validation,
        };
    }

    // If fewer than two grades are entered, return a message
    return {
        grade: "N/A",
        isPredicted: false,
        message: "Enter at least two grades to calculate a predicted overall grade.",
    };
};



// Remove an evaluation
export const removeEvaluation = (
    currentClasses: CurrentClass[],
    activeClassIndex: number,
    type: "tests" | "assignments",
    index: number
): CurrentClass[] => {
    const updatedClasses = [...currentClasses];
    updatedClasses[activeClassIndex][type].splice(index, 1);
    return updatedClasses;
};

// Add a new evaluation
export const addEvaluation = (
    currentClasses: CurrentClass[],
    activeClassIndex: number,
    type: "tests" | "assignments"
): CurrentClass[] => {
    const updatedClasses = [...currentClasses];
    const evaluations = updatedClasses[activeClassIndex][type];

    evaluations.push({
        evaluation: `${type === "tests" ? "Test" : "Assignment"} ${evaluations.length + 1}`,
        weight: "",
    });

    return updatedClasses;
};

// Navigate to the next or previous card
export const navigateCard = (
    activeClassIndex: number,
    direction: "left" | "right",
    totalClasses: number
): number => {
    if (direction === "left") {
        return activeClassIndex === 0 ? totalClasses - 1 : activeClassIndex - 1;
    } else if (direction === "right") {
        return activeClassIndex === totalClasses - 1 ? 0 : activeClassIndex + 1;
    }
    return activeClassIndex;
};

// Simulate course offering pattern (reasonable assumptions)
const simulateCourseOffering = (courseId: string): { nextOffering: string; isOncePerYear: boolean } => {
    // Extract numeric part from course ID (e.g., "PROG49332" -> 49332)
    const numericPart = courseId.replace(/[A-Z]/g, '');
    const lastDigit = parseInt(numericPart.slice(-1)) || 0;

    // Courses ending in even numbers: offered Fall and Winter
    // Courses ending in odd numbers: offered Winter and Summer
    // This creates a reasonable distribution
    if (lastDigit % 2 === 0) {
        return {
            nextOffering: "Winter 2026", // Assuming current term is Fall 2025
            isOncePerYear: false
        };
    } else {
        return {
            nextOffering: "Fall 2026", // Next academic year
            isOncePerYear: true
        };
    }
};

// Calculate comprehensive drop recommendation
export const calculateComprehensiveDropAnalysis = async (
    currentClasses: CurrentClass[],
    targetClassIndex: number,
    studentID: string
): Promise<ComprehensiveDropAnalysis> => {
    const targetClass = currentClasses[targetClassIndex];
    const courseId = targetClass.class.course.id;

    // Get basic drop impact analysis
    const basicAnalysis = await calculateDropClassImpact(currentClasses, targetClassIndex, studentID);

    // 1. GPA Impact Analysis
    const gpaImpact = {
        termChange: basicAnalysis.impact.termGPAChange,
        cumulativeChange: basicAnalysis.impact.cumulativeGPAChange,
        weight: 0.4, // 40% weight
        impact: basicAnalysis.impact.termGPAChange > 0.1 ? "POSITIVE" :
                basicAnalysis.impact.termGPAChange < -0.1 ? "NEGATIVE" : "NEUTRAL" as "POSITIVE" | "NEGATIVE" | "NEUTRAL"
    };

    // 2. Course Offering Analysis
    const offering = simulateCourseOffering(courseId);
    const graduationDelay = offering.isOncePerYear ? 8 : 4; // months delay

    const courseOffering = {
        nextOffering: offering.nextOffering,
        isOncePerYear: offering.isOncePerYear,
        graduationDelay,
        weight: 0.25, // 25% weight
        impact: offering.isOncePerYear ? "NEGATIVE" : "NEUTRAL" as "POSITIVE" | "NEGATIVE" | "NEUTRAL"
    };

    // 3. Prerequisite Chain Analysis (simplified - would need API call for full analysis)
    const prerequisiteChain = {
        dependentCourses: [], // Would query from database
        blockedCourses: 0, // Simplified for now
        cascadeDelay: 0,
        weight: 0.25, // 25% weight
        impact: "NEUTRAL" as "POSITIVE" | "NEGATIVE" | "NEUTRAL"
    };

    // 4. Credit Impact Analysis
    const creditImpact = {
        creditsLost: basicAnalysis.dropScenario.creditHoursLost,
        weight: 0.1, // 10% weight
        impact: basicAnalysis.dropScenario.creditHoursLost > 0 ? "NEGATIVE" : "NEUTRAL" as "POSITIVE" | "NEGATIVE" | "NEUTRAL"
    };

    // Calculate weighted score
    const factors = [
        { score: gpaImpact.impact === "POSITIVE" ? 1 : gpaImpact.impact === "NEGATIVE" ? -1 : 0, weight: gpaImpact.weight },
        { score: courseOffering.impact === "POSITIVE" ? 1 : courseOffering.impact === "NEGATIVE" ? -1 : 0, weight: courseOffering.weight },
        { score: prerequisiteChain.impact === "POSITIVE" ? 1 : prerequisiteChain.impact === "NEGATIVE" ? -1 : 0, weight: prerequisiteChain.weight },
        { score: creditImpact.impact === "POSITIVE" ? 1 : creditImpact.impact === "NEGATIVE" ? -1 : 0, weight: creditImpact.weight }
    ];

    const weightedScore = factors.reduce((sum, factor) => sum + (factor.score * factor.weight), 0);

    // Decision logic
    const decision: "DROP" | "KEEP" = weightedScore > 0.1 ? "DROP" : "KEEP";
    const confidence = Math.min(Math.abs(weightedScore) * 100, 95); // Cap at 95% confidence

    // Generate pros and cons
    const pros: string[] = [];
    const cons: string[] = [];

    if (gpaImpact.impact === "POSITIVE") {
        pros.push(`Would improve term GPA by ${Math.abs(gpaImpact.termChange).toFixed(2)} points`);
        pros.push(`Would improve cumulative GPA by ${Math.abs(gpaImpact.cumulativeChange).toFixed(2)} points`);
    } else if (gpaImpact.impact === "NEGATIVE") {
        cons.push(`Would lower term GPA by ${Math.abs(gpaImpact.termChange).toFixed(2)} points`);
        cons.push(`Would lower cumulative GPA by ${Math.abs(gpaImpact.cumulativeChange).toFixed(2)} points`);
    }

    if (courseOffering.isOncePerYear) {
        cons.push(`Course only offered once per year (next: ${courseOffering.nextOffering})`);
        cons.push(`Could delay graduation by ${graduationDelay} months`);
    } else {
        pros.push(`Course offered multiple times per year (next: ${courseOffering.nextOffering})`);
        pros.push("Minimal graduation timeline impact");
    }

    if (creditImpact.creditsLost > 0) {
        cons.push(`Would lose ${creditImpact.creditsLost} credit hours this term`);
    }

    // Add decision-specific recommendations
    if (decision === "DROP") {
        pros.push("Overall analysis favors dropping this course");
    } else {
        cons.push("Overall analysis favors keeping this course");
    }

    return {
        decision,
        confidence,
        factors: {
            gpaImpact,
            courseOffering,
            prerequisiteChain,
            creditImpact
        },
        pros,
        cons
    };
};

// Calculate minimum effort scenarios
export const calculateMinimumEffortScenarios = (evaluations: Evaluation[]): MinimumEffortAnalysis => {
    console.log('🎯 calculateMinimumEffortScenarios called with evaluations:', evaluations);

    // Safety check for undefined evaluations
    if (!evaluations || !Array.isArray(evaluations)) {
        console.log('❌ Evaluations is undefined or not array');
        return {
            scenarios: [],
            currentGrade: 0,
            remainingWeight: 0
        };
    }

    const targets = [
        { value: 50, label: "Pass (50%)" },
        { value: 60, label: "C (60%)" },
        { value: 70, label: "B- (70%)" },
        { value: 75, label: "B (75%)" },
        { value: 80, label: "B+ (80%)" },
        { value: 85, label: "A- (85%)" },
        { value: 90, label: "A (90%)" },
        { value: 95, label: "A+ (95%)" }
    ];

    // Separate completed and remaining evaluations
    const completedEvaluations = evaluations.filter(evaluation => evaluation.grade && evaluation.grade.trim() !== "");
    const remainingEvaluations = evaluations.filter(evaluation => !evaluation.grade || evaluation.grade.trim() === "");

    console.log('✅ Completed evaluations:', completedEvaluations);
    console.log('⏳ Remaining evaluations:', remainingEvaluations);

    // Calculate current weighted grade from completed evaluations
    let completedWeightedSum = 0;
    let completedTotalWeight = 0;

    completedEvaluations.forEach(evaluation => {
        const weight = parseFloat(evaluation.weight) || 0;
        const grade = parseFloat(evaluation.grade!) || 0;
        completedWeightedSum += (weight * grade) / 100;
        completedTotalWeight += weight;
    });

    // Calculate remaining weight
    const remainingWeight = remainingEvaluations.reduce((sum, evaluation) => {
        return sum + (parseFloat(evaluation.weight) || 0);
    }, 0);

    // Validate total weight
    const totalWeight = completedTotalWeight + remainingWeight;
    console.log('⚖️ Weight Analysis:');
    console.log('   - Completed weight:', completedTotalWeight);
    console.log('   - Remaining weight:', remainingWeight);
    console.log('   - Total weight:', totalWeight);

    if (totalWeight !== 100) {
        console.log('❌ Total weight is not 100, returning empty scenarios');
        return {
            scenarios: [],
            currentGrade: 0,
            remainingWeight: 0
        };
    }

    console.log('✅ Weight validation passed');

    const currentGrade = completedTotalWeight > 0 ? (completedWeightedSum / completedTotalWeight) * 100 : 0;

    console.log('📊 Current Grade Calculation:');
    console.log('   - Completed weighted sum:', completedWeightedSum);
    console.log('   - Current grade:', currentGrade);

    // Calculate scenarios for each target
    const scenarios: MinimumEffortScenario[] = targets.map(target => {
        // Formula: (target.value - completedWeightedSum) / remainingWeight * 100
        const requiredGrade = remainingWeight > 0 ?
            (target.value - completedWeightedSum) / remainingWeight * 100 : 0;

        console.log(`🧮 Calculation for ${target.label}:`);
        console.log(`   Target: ${target.value} - CompletedSum: ${completedWeightedSum} = ${target.value - completedWeightedSum}`);
        console.log(`   (${target.value - completedWeightedSum}) / ${remainingWeight} * 100 = ${requiredGrade}`);

        const isAchievable = requiredGrade <= 100 && requiredGrade >= 0;

        // Determine effort level
        let effort: "MINIMAL" | "LOW" | "MODERATE" | "HIGH" | "EXTREME";
        let message: string;

        if (!isAchievable) {
            if (requiredGrade < 0) {
                effort = "MINIMAL";
                message = "Already achieved!";
            } else {
                effort = "EXTREME";
                message = "Not achievable with perfect scores";
            }
        } else if (requiredGrade <= 50) {
            effort = "MINIMAL";
            message = `Need ${requiredGrade.toFixed(1)}% average on remaining work`;
        } else if (requiredGrade <= 65) {
            effort = "LOW";
            message = `Need ${requiredGrade.toFixed(1)}% average on remaining work`;
        } else if (requiredGrade <= 80) {
            effort = "MODERATE";
            message = `Need ${requiredGrade.toFixed(1)}% average on remaining work`;
        } else if (requiredGrade <= 95) {
            effort = "HIGH";
            message = `Need ${requiredGrade.toFixed(1)}% average on remaining work`;
        } else {
            effort = "EXTREME";
            message = `Need ${requiredGrade.toFixed(1)}% average (very challenging)`;
        }

        console.log(`🎯 Target ${target.label}: Required grade = ${requiredGrade.toFixed(1)}%, Achievable = ${isAchievable}, Effort = ${effort}`);

        return {
            target: target.value,
            targetLabel: target.label,
            isAchievable: isAchievable && requiredGrade >= 0,
            requiredGrade: Math.max(0, requiredGrade),
            remainingWeight,
            effort,
            message
        };
    });

    console.log(`🏁 Final result: ${scenarios.length} scenarios generated`);
    console.log('📋 Scenarios:', scenarios);

    return {
        scenarios,
        currentGrade,
        remainingWeight
    };
};
