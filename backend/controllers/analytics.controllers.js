import {
    calculateCurrentGrade,
    calculateDropClassImpact,
    calculateComprehensiveDropAnalysis,
    calculateMinimumEffortScenarios
} from '../services/analyticsCalculation.services.js';

import {
    calculateAdvancedGrade,
    calculateAdvancedDropAnalysis
} from '../services/advancedAnalytics.services.js';

// Calculate predicted grade for a student's evaluations
export const calculatePredictedGrade = async (req, res) => {
    const student_id = req.params.id;
    const { evaluations } = req.body;

    console.log("Calculating predicted grade for student:", student_id);
    console.log("Evaluations received:", evaluations);

    try {
        // Validate input
        if (!evaluations || !Array.isArray(evaluations)) {
            return res.status(400).json({
                message: "Invalid evaluations data. Expected array of evaluations."
            });
        }

        // Use advanced analytics for comprehensive grade prediction
        const result = calculateAdvancedGrade(evaluations);

        console.log("Grade calculation result:", result);

        res.status(200).json({
            message: "Grade calculated successfully",
            student_id: parseInt(student_id),
            ...result
        });

    } catch (err) {
        console.error("Error calculating predicted grade:", err);
        res.status(500).json({
            message: "Internal server error calculating grade"
        });
    }
};

// Calculate drop class impact analysis
export const calculateDropImpact = async (req, res) => {
    const student_id = req.params.id;
    const { currentClasses, targetClassIndex } = req.body;

    console.log("Calculating drop impact for student:", student_id);
    console.log("Target class index:", targetClassIndex);
    console.log("Current classes count:", currentClasses?.length);

    try {
        // Validate input
        if (!currentClasses || !Array.isArray(currentClasses)) {
            return res.status(400).json({
                message: "Invalid currentClasses data. Expected array of classes."
            });
        }

        if (targetClassIndex === undefined || targetClassIndex < 0 || targetClassIndex >= currentClasses.length) {
            return res.status(400).json({
                message: "Invalid targetClassIndex. Must be within bounds of currentClasses array."
            });
        }

        // Calculate drop impact using analytics service
        const result = calculateDropClassImpact(currentClasses, targetClassIndex);

        console.log("Drop impact calculation result:", result);

        res.status(200).json({
            message: "Drop impact calculated successfully",
            student_id: parseInt(student_id),
            targetClassIndex,
            ...result
        });

    } catch (err) {
        console.error("Error calculating drop impact:", err);
        res.status(500).json({
            message: "Internal server error calculating drop impact"
        });
    }
};

// Calculate comprehensive drop analysis
export const calculateComprehensiveDropAnalysisAPI = async (req, res) => {
    const student_id = req.params.id;
    const { currentClasses, targetClassIndex } = req.body;

    console.log("Calculating comprehensive drop analysis for student:", student_id);
    console.log("Target class index:", targetClassIndex);
    console.log("Current classes count:", currentClasses?.length);

    try {
        // Validate input
        if (!currentClasses || !Array.isArray(currentClasses)) {
            return res.status(400).json({
                message: "Invalid currentClasses data. Expected array of classes."
            });
        }

        if (targetClassIndex === undefined || targetClassIndex < 0 || targetClassIndex >= currentClasses.length) {
            return res.status(400).json({
                message: "Invalid targetClassIndex. Must be within bounds of currentClasses array."
            });
        }

        // Use advanced TOPSIS analysis for drop recommendations
        const result = calculateAdvancedDropAnalysis(currentClasses, targetClassIndex);

        console.log("Comprehensive drop analysis result:", result);

        res.status(200).json({
            message: "Comprehensive drop analysis calculated successfully",
            student_id: parseInt(student_id),
            targetClassIndex,
            ...result
        });

    } catch (err) {
        console.error("Error calculating comprehensive drop analysis:", err);
        res.status(500).json({
            message: "Internal server error calculating comprehensive drop analysis"
        });
    }
};

// Calculate minimum effort scenarios for grade targets
export const calculateMinimumEffortScenariosAPI = async (req, res) => {
    const student_id = req.params.id;
    const { evaluations } = req.body;

    console.log("Calculating minimum effort scenarios for student:", student_id);
    console.log("Evaluations received:", evaluations);

    try {
        // Validate input
        if (!evaluations || !Array.isArray(evaluations)) {
            return res.status(400).json({
                message: "Invalid evaluations data. Expected array of evaluations."
            });
        }

        // Calculate minimum effort scenarios using analytics service
        const result = calculateMinimumEffortScenarios(evaluations);

        console.log("Minimum effort scenarios result:", result);

        res.status(200).json({
            message: "Minimum effort scenarios calculated successfully",
            student_id: parseInt(student_id),
            ...result
        });

    } catch (err) {
        console.error("Error calculating minimum effort scenarios:", err);
        res.status(500).json({
            message: "Internal server error calculating minimum effort scenarios"
        });
    }
};

// Advanced Bayesian grade prediction with risk assessment
export const calculateAdvancedGradeAPI = async (req, res) => {
    const student_id = req.params.id;
    const { evaluations } = req.body;

    console.log("Advanced grade calculation for student:", student_id);

    try {
        if (!evaluations || !Array.isArray(evaluations)) {
            return res.status(400).json({
                message: "Invalid evaluations data. Expected array of evaluations."
            });
        }

        const result = calculateAdvancedGrade(evaluations);

        res.status(200).json({
            message: "Advanced grade calculation completed",
            student_id: parseInt(student_id),
            ...result
        });

    } catch (err) {
        console.error("Error in advanced grade calculation:", err);
        res.status(500).json({
            message: "Internal server error in advanced analytics"
        });
    }
};

// Advanced TOPSIS drop analysis
export const calculateAdvancedDropAnalysisAPI = async (req, res) => {
    const student_id = req.params.id;
    const { currentClasses, targetClassIndex } = req.body;

    console.log("Advanced drop analysis for student:", student_id);

    try {
        if (!currentClasses || !Array.isArray(currentClasses)) {
            return res.status(400).json({
                message: "Invalid currentClasses data. Expected array of classes."
            });
        }

        if (targetClassIndex === undefined || targetClassIndex < 0 || targetClassIndex >= currentClasses.length) {
            return res.status(400).json({
                message: "Invalid targetClassIndex. Must be within bounds of currentClasses array."
            });
        }

        const result = calculateAdvancedDropAnalysis(currentClasses, targetClassIndex);

        res.status(200).json({
            message: "Advanced drop analysis completed",
            student_id: parseInt(student_id),
            targetClassIndex,
            ...result
        });

    } catch (err) {
        console.error("Error in advanced drop analysis:", err);
        res.status(500).json({
            message: "Internal server error in advanced drop analysis"
        });
    }
};