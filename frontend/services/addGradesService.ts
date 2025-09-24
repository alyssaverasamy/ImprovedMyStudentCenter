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
