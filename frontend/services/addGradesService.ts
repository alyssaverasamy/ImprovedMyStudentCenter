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

// Calculate the current grade
export const calculateCurrentGrade = (evaluations: Evaluation[]): string => {
    if (evaluations.length === 0) return "N/A";

    let totalWeight = 0;
    let weightedSum = 0;

    evaluations.forEach((evaluation) => {
        const weight = parseFloat(evaluation.weight || "0");
        const grade = parseFloat(evaluation.grade || "0");

        if (!isNaN(weight) && weight > 0) {
            totalWeight += weight;

            if (!isNaN(grade)) {
                weightedSum += (weight * grade) / 100; // Weighted contribution
            }
        }
    });

    // If total weight is 0, return "N/A"
    if (totalWeight === 0) return "N/A";

    // Calculate weighted average
    return (weightedSum / totalWeight * 100).toFixed(2);
};

// Remove an evaluation
export const removeEvaluation = (
    currentClasses: CurrentClass[],
    activeClassIndex: number,
    type: "tests" | "assignments",
    index: number
): CurrentClass[] => {
    const updatedClasses = [...currentClasses];
    updatedClasses[activeClassIndex][type].splice(index, 1); // Remove the item at the index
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
