// Created by Michael Werbowy
// Used by AddGradesScreen
// Handles AsyncStorage, Fetches current classes from DB, Calculates current grades, navigates between class cards

import AsyncStorage from "@react-native-async-storage/async-storage";
import Axios from "axios";
import { api } from "../constants/apiLinks";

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

// Simple scenario result for "what if" calculations
export type SimpleScenarioResult = {
    grade: string;
    isComplete: boolean;
    message?: string;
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


// Backend API call for grade calculation (basic)
export const calculateCurrentGradeAPI = async (
    studentID: string,
    evaluations: Evaluation[]
): Promise<{
    grade: string;
    isPredicted: boolean;
    message?: string;
    trustworthiness?: string;
    probabilityAnalysis?: any;
    rule50Validation?: { isValid: boolean; message?: string; examAvg?: number; otherAvg?: number; overallAvg?: number };
}> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/calculate-grade`, {
            evaluations
        });

        if (response.status === 200) {
            const { grade, isPredicted, message, trustworthiness, probabilityAnalysis, rule50Validation } = response.data;
            return {
                grade,
                isPredicted,
                message,
                trustworthiness: trustworthiness?.toString(),
                probabilityAnalysis,
                rule50Validation
            };
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling analytics API:", error);
        throw error;
    }
};

// Advanced Bayesian grade calculation with full analytics
export const calculateAdvancedGradeAPI = async (
    studentID: string,
    evaluations: Evaluation[]
): Promise<{
    grade: string;
    isPredicted: boolean;
    confidence: number;
    trustworthiness: number;
    bayesianAnalysis: any;
    monteCarloAnalysis: any;
    trustworthinessAnalysis: any;
    riskAssessment: any;
    method: string;
}> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/advanced-grade-calculation`, {
            evaluations
        });

        if (response.status === 200) {
            return response.data;
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling advanced analytics API:", error);
        throw error;
    }
};

// Calculate drop class impact using backend API
export const calculateDropClassImpactAPI = async (
    studentID: string,
    currentClasses: CurrentClass[],
    targetClassIndex: number
): Promise<DropImpactAnalysis> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/calculate-drop-impact`, {
            currentClasses,
            targetClassIndex
        });
        if (response.status === 200) {
            const { currentScenario, dropScenario, impact, targetClass } = response.data;
            return {
                currentScenario,
                dropScenario,
                impact
            };
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling drop impact API:", error);
        throw error;
    }
};

// Calculate comprehensive drop analysis using backend API (basic)
export const calculateComprehensiveDropAnalysisAPI = async (
    studentID: string,
    currentClasses: CurrentClass[],
    targetClassIndex: number
): Promise<ComprehensiveDropAnalysis> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/calculate-comprehensive-drop-analysis`, {
            currentClasses,
            targetClassIndex
        });
        if (response.status === 200) {
            const { decision, confidence, factors, pros, cons } = response.data;
            return {
                decision,
                confidence,
                factors,
                pros,
                cons
            };
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling comprehensive drop analysis API:", error);
        throw error;
    }
};

// Advanced TOPSIS drop analysis with multi-criteria decision analysis
export const calculateAdvancedDropAnalysisAPI = async (
    studentID: string,
    currentClasses: CurrentClass[],
    targetClassIndex: number
): Promise<{
    recommendation: string;
    confidence: number;
    topsisAnalysis: any;
    currentGradeAnalysis: any;
    method: string;
}> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/advanced-drop-analysis`, {
            currentClasses,
            targetClassIndex
        });
        if (response.status === 200) {
            return response.data;
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling advanced drop analysis API:", error);
        throw error;
    }
};

// Calculate minimum effort scenarios using backend API
export const calculateMinimumEffortScenariosAPI = async (
    studentID: string,
    evaluations: Evaluation[]
): Promise<MinimumEffortAnalysis> => {
    try {
        const response = await Axios.post(`${api}/analytics/${studentID}/calculate-minimum-effort-scenarios`, {
            evaluations
        });
        if (response.status === 200) {
            const { scenarios, currentGrade, remainingWeight } = response.data;
            return {
                scenarios,
                currentGrade,
                remainingWeight
            };
        } else {
            throw new Error(`API returned status ${response.status}`);
        }
    } catch (error) {
        console.error("Error calling minimum effort scenarios API:", error);
        throw error;
    }
};

// Simple weighted average calculation for "what if" scenarios
export const calculateSimpleScenario = (evaluations: Evaluation[]): SimpleScenarioResult => {
    // Filter evaluations with valid grades and weights
    const validEvaluations = evaluations.filter(e =>
        e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade)) &&
        e.weight && e.weight.trim() !== "" && !isNaN(parseFloat(e.weight))
    );

    if (validEvaluations.length === 0) {
        return {
            grade: "No grades",
            isComplete: false,
            message: "No valid evaluations specified"
        };
    }

    // Calculate total weight
    const totalWeight = validEvaluations.reduce((sum, evaluation) => {
        return sum + parseFloat(evaluation.weight);
    }, 0);

    if (totalWeight === 0) {
        return {
            grade: "No weights",
            isComplete: false,
            message: "No weights specified"
        };
    }

    // Calculate weighted average
    const weightedSum = validEvaluations.reduce((sum, evaluation) => {
        const grade = parseFloat(evaluation.grade);
        const weight = parseFloat(evaluation.weight);
        return sum + (grade * weight / 100);
    }, 0);

    const finalGrade = (weightedSum / totalWeight) * 100;

    // Check if all evaluations have grades (complete scenario)
    const allEvaluationsWithWeights = evaluations.filter(e =>
        e.weight && e.weight.trim() !== "" && !isNaN(parseFloat(e.weight))
    );
    const allHaveGrades = allEvaluationsWithWeights.every(e =>
        e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
    );

    const expectedTotalWeight = allEvaluationsWithWeights.reduce((sum, evaluation) => {
        return sum + parseFloat(evaluation.weight);
    }, 0);

    return {
        grade: `${finalGrade.toFixed(1)}%`,
        isComplete: allHaveGrades && Math.abs(expectedTotalWeight - 100) < 0.01,
        message: allHaveGrades ? "Complete scenario" : `Partial scenario (${totalWeight}% weighted)`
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



