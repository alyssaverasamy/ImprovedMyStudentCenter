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
            return JSON.parse(storedData);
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

// Calculate the current grade with probability analysis
export const calculateCurrentGrade = (
    evaluations: Evaluation[]
): {
    grade: string;
    isPredicted: boolean;
    message?: string;
    trustworthiness?: string;
    probabilityAnalysis?: ProbabilityResult;
} => {
    if (evaluations.length === 0) {
        return { grade: "N/A", isPredicted: false, message: "No evaluations available." };
    }

    let totalWeight = 0;
    let weightedSum = 0;
    let gradeCount = 0;
    let gradeSum = 0;
    let enteredWeight = 0;
    let missingWeight = 0;

    // Calculate total weight, sum of entered grades, and their respective weights
    evaluations.forEach((evaluation) => {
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
        return {
            grade: weightedSum.toFixed(2),
            isPredicted: false,
            probabilityAnalysis,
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

        return {
            grade: weightedSum.toFixed(1),
            isPredicted: true,
            trustworthiness: `${trustworthiness}%`,
            probabilityAnalysis,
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
