// Analytics Calculation Services
// Handles complex grade calculations, predictions, and analysis
// Migrated from frontend for better separation of concerns

// Calculate pass/fail probability based on current performance
export const calculatePassFailProbability = (currentGrade, completedWeight) => {
    if (completedWeight === 0) {
        return {
            passProbability: 50.0,
            riskLevel: "UNKNOWN",
            confidence: "LOW",
            gradeNeededToPass: 50.0
        };
    }

    const remainingWeight = 100 - completedWeight;
    const gradeNeededToPass = Math.max(0, (50 - (currentGrade * completedWeight / 100)) / (remainingWeight / 100));

    let passProbability;
    let riskLevel;
    let confidence;

    if (currentGrade >= 80) {
        passProbability = gradeNeededToPass <= 20 ? 95.0 : 85.0;
        riskLevel = "LOW";
        confidence = "HIGH";
    } else if (currentGrade >= 70) {
        passProbability = gradeNeededToPass <= 30 ? 80.0 : 65.0;
        riskLevel = "LOW";
        confidence = "HIGH";
    } else if (currentGrade >= 60) {
        passProbability = gradeNeededToPass <= 40 ? 70.0 : 50.0;
        riskLevel = "MEDIUM";
        confidence = "MEDIUM";
    } else if (currentGrade >= 50) {
        passProbability = gradeNeededToPass <= 50 ? 60.0 : 30.0;
        riskLevel = "HIGH";
        confidence = "MEDIUM";
    } else {
        passProbability = gradeNeededToPass <= 60 ? 40.0 : 15.0;
        riskLevel = "HIGH";
        confidence = "MEDIUM";
    }

    if (gradeNeededToPass > 100) {
        passProbability = 0.0;
        riskLevel = "CRITICAL";
        confidence = "HIGH";
    }

    return {
        passProbability: Math.max(0, Math.min(100, passProbability)),
        riskLevel,
        confidence,
        gradeNeededToPass: Math.min(100, gradeNeededToPass)
    };
};

// Validate Sheridan College 50/50 Rule with weighted averages
export const validateSheridan50Rule = (evaluations) => {
    // Separate exams (midterm and final) from other work (tests and assignments)
    const exams = evaluations.filter(evaluation =>
        evaluation.evaluation === "Midterm" || evaluation.evaluation === "Final Exam"
    );
    const otherWork = evaluations.filter(evaluation =>
        evaluation.evaluation !== "Midterm" && evaluation.evaluation !== "Final Exam"
    );

    // Check if we have grades for both categories
    const examGrades = exams.filter(exam => exam.grade && exam.grade.trim() !== "" && !isNaN(parseFloat(exam.grade)));
    const otherGrades = otherWork.filter(work => work.grade && work.grade.trim() !== "" && !isNaN(parseFloat(work.grade)));

    if (examGrades.length === 0 && otherGrades.length === 0) {
        return { isValid: true, message: null }; // No grades to validate yet
    }

    // Calculate weighted averages for exams and other work
    let examWeightedSum = 0;
    let examTotalWeight = 0;
    let otherWeightedSum = 0;
    let otherTotalWeight = 0;

    examGrades.forEach(exam => {
        const weight = parseFloat(exam.weight);
        const grade = parseFloat(exam.grade);
        examWeightedSum += (weight * grade);
        examTotalWeight += weight;
    });

    otherGrades.forEach(work => {
        const weight = parseFloat(work.weight);
        const grade = parseFloat(work.grade);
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
        message: null,
        examAvg,
        otherAvg,
        overallAvg
    };
};

// Main grade calculation function
export const calculateCurrentGrade = (evaluations) => {
    if (!evaluations || evaluations.length === 0) {
        return {
            grade: "No evaluations",
            isPredicted: false,
            message: "Add evaluations to see your grade",
            trustworthiness: 0,
            probabilityAnalysis: null,
            rule50Validation: { isValid: true, message: null }
        };
    }

    // Separate completed and incomplete evaluations
    const completedEvaluations = evaluations.filter(evaluation =>
        evaluation.grade && evaluation.grade.trim() !== ""
    );
    const incompleteEvaluations = evaluations.filter(evaluation =>
        !evaluation.grade || evaluation.grade.trim() === ""
    );

    if (completedEvaluations.length === 0) {
        return {
            grade: "No grades entered",
            isPredicted: false,
            message: "Enter grades to see your current standing",
            trustworthiness: 0,
            probabilityAnalysis: null,
            rule50Validation: validateSheridan50Rule(evaluations)
        };
    }

    // Calculate weighted grade from completed evaluations
    let completedWeightedSum = 0;
    let completedTotalWeight = 0;

    completedEvaluations.forEach(evaluation => {
        const weight = parseFloat(evaluation.weight) || 0;
        const grade = parseFloat(evaluation.grade) || 0;
        completedWeightedSum += (weight * grade) / 100;
        completedTotalWeight += weight;
    });

    const currentGrade = completedTotalWeight > 0 ? (completedWeightedSum / completedTotalWeight) * 100 : 0;

    // Calculate trustworthiness (percentage of total grade completed)
    const trustworthiness = Math.min(100, completedTotalWeight);

    let finalGrade;
    let isPredicted = false;
    let message;

    if (incompleteEvaluations.length === 0) {
        // All evaluations completed
        finalGrade = currentGrade.toFixed(1) + "%";
        message = "Final grade calculated";
    } else if (completedEvaluations.length >= 2) {
        // Predict based on current performance
        isPredicted = true;
        finalGrade = currentGrade.toFixed(1) + "%";
        message = `Predicted based on ${completedEvaluations.length} completed evaluation${completedEvaluations.length > 1 ? 's' : ''}`;
    } else {
        // Only one evaluation completed
        finalGrade = currentGrade.toFixed(1) + "%";
        message = "Based on 1 evaluation - prediction unreliable";
    }

    // Calculate probability analysis
    const probabilityAnalysis = calculatePassFailProbability(currentGrade, completedTotalWeight);

    // Validate Sheridan 50/50 rule
    const rule50Validation = validateSheridan50Rule(evaluations);

    return {
        grade: finalGrade,
        isPredicted,
        message,
        trustworthiness,
        probabilityAnalysis,
        rule50Validation
    };
};

// Helper function to convert numerical grade to GPA points
const convertToGradePoint = (numericalGrade) => {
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

// Simulate course offering patterns
const simulateCourseOffering = (courseId) => {
    // Extract numeric part from course ID (e.g., "PROG49332" -> 49332)
    const numericPart = courseId.replace(/[A-Z]/g, '');
    const lastDigit = parseInt(numericPart.slice(-1)) || 0;

    // Courses ending in even numbers: offered Fall and Winter
    // Courses ending in odd numbers: offered Winter and Summer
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

// Calculate drop class impact analysis
export const calculateDropClassImpact = (currentClasses, targetClassIndex) => {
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
    const predictedClassGrade = predictedGrade === "No evaluations" || predictedGrade === "No grades entered" ? 0 : parseFloat(predictedGrade.replace('%', ''));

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
        const classGrade = grade === "No evaluations" || grade === "No grades entered" ? 0 : parseFloat(grade.replace('%', ''));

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
    let dropValidClassCount = 0;

    otherClasses.forEach(classItem => {
        const evaluations = [
            classItem.midterm,
            classItem.final,
            ...classItem.tests,
            ...classItem.assignments
        ].filter(Boolean);

        const { grade } = calculateCurrentGrade(evaluations);
        const classGrade = grade === "No evaluations" || grade === "No grades entered" ? 0 : parseFloat(grade.replace('%', ''));

        if (classGrade > 0) {
            dropGradePoints += convertToGradePoint(classGrade) * creditHours;
            dropCreditHours += creditHours;
            dropValidClassCount++;
        }
    });

    const dropTermGPA = dropCreditHours > 0 ? dropGradePoints / dropCreditHours : 0;

    // Calculate cumulative GPA impact (simplified - assumes equal weighting)
    const assumedPreviousGPA = 3.0; // Would come from student record
    const assumedPreviousCreditHours = 30; // Would come from student record

    const currentCumulativeGPA = (assumedPreviousGPA * assumedPreviousCreditHours + totalGradePoints) /
                                 (assumedPreviousCreditHours + totalCreditHours);
    const dropCumulativeGPA = (assumedPreviousGPA * assumedPreviousCreditHours + dropGradePoints) /
                             (assumedPreviousCreditHours + dropCreditHours);

    return {
        currentScenario: {
            termGPA: currentTermGPA,
            cumulativeGPA: currentCumulativeGPA,
            totalClasses: validClassCount,
            creditHours: totalCreditHours
        },
        dropScenario: {
            termGPA: dropTermGPA,
            cumulativeGPA: dropCumulativeGPA,
            totalClasses: dropValidClassCount,
            creditHours: dropCreditHours,
            creditHoursLost: creditHours
        },
        impact: {
            termGPAChange: dropTermGPA - currentTermGPA,
            cumulativeGPAChange: dropCumulativeGPA - currentCumulativeGPA,
            classesReduced: validClassCount - dropValidClassCount
        },
        targetClass: {
            course: targetClass.class.course,
            predictedGrade: predictedClassGrade,
            creditHours: creditHours
        }
    };
};

// Calculate comprehensive drop analysis
export const calculateComprehensiveDropAnalysis = (currentClasses, targetClassIndex) => {
    const targetClass = currentClasses[targetClassIndex];
    const courseId = targetClass.class.course.id;

    // Get basic drop impact analysis
    const basicAnalysis = calculateDropClassImpact(currentClasses, targetClassIndex);

    // 1. GPA Impact Analysis
    const gpaImpact = {
        termChange: basicAnalysis.impact.termGPAChange,
        cumulativeChange: basicAnalysis.impact.cumulativeGPAChange,
        weight: 0.4, // 40% weight
        impact: basicAnalysis.impact.termGPAChange > 0.1 ? "POSITIVE" :
                basicAnalysis.impact.termGPAChange < -0.1 ? "NEGATIVE" : "NEUTRAL"
    };

    // 2. Course Offering Analysis
    const offering = simulateCourseOffering(courseId);
    const graduationDelay = offering.isOncePerYear ? 8 : 4; // months delay

    const courseOffering = {
        nextOffering: offering.nextOffering,
        isOncePerYear: offering.isOncePerYear,
        graduationDelay,
        weight: 0.25, // 25% weight
        impact: offering.isOncePerYear ? "NEGATIVE" : "NEUTRAL"
    };

    // 3. Prerequisite Chain Analysis (simplified - would need API call for full analysis)
    const prerequisiteChain = {
        dependentCourses: [], // Would query from database
        blockedCourses: 0, // Simplified for now
        cascadeDelay: 0,
        weight: 0.25, // 25% weight
        impact: "NEUTRAL"
    };

    // 4. Credit Impact Analysis
    const creditImpact = {
        creditsLost: basicAnalysis.dropScenario.creditHoursLost,
        weight: 0.1, // 10% weight
        impact: basicAnalysis.dropScenario.creditHoursLost > 0 ? "NEGATIVE" : "NEUTRAL"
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
    const decision = weightedScore > 0.1 ? "DROP" : "KEEP";
    const confidence = Math.min(Math.abs(weightedScore) * 100, 95); // Cap at 95% confidence

    // Generate pros and cons
    const pros = [];
    const cons = [];

    if (gpaImpact.impact === "POSITIVE") {
        pros.push("Dropping will improve your GPA");
    } else if (gpaImpact.impact === "NEGATIVE") {
        cons.push("Dropping will lower your GPA");
    }

    if (courseOffering.impact === "NEGATIVE") {
        cons.push(`Course only offered once per year - next chance: ${courseOffering.nextOffering}`);
    }

    if (creditImpact.creditsLost > 0) {
        cons.push(`You'll lose ${creditImpact.creditsLost} credit hours`);
    }

    if (basicAnalysis.targetClass.predictedGrade < 50) {
        pros.push("Current performance indicates likely failure");
    } else if (basicAnalysis.targetClass.predictedGrade > 80) {
        cons.push("You're performing well in this course");
    }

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

// Calculate minimum effort scenarios for grade targets
export const calculateMinimumEffortScenarios = (evaluations) => {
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
    const completedEvaluations = evaluations.filter(evaluation =>
        evaluation.grade && evaluation.grade.trim() !== ""
    );
    const remainingEvaluations = evaluations.filter(evaluation =>
        !evaluation.grade || evaluation.grade.trim() === ""
    );

    console.log('✅ Completed evaluations:', completedEvaluations);
    console.log('⏳ Remaining evaluations:', remainingEvaluations);

    // Calculate current weighted grade from completed evaluations
    let completedWeightedSum = 0;
    let completedTotalWeight = 0;

    completedEvaluations.forEach(evaluation => {
        const weight = parseFloat(evaluation.weight) || 0;
        const grade = parseFloat(evaluation.grade) || 0;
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
    const scenarios = targets.map(target => {
        // Formula: (target.value - completedWeightedSum) / remainingWeight * 100
        const requiredGrade = remainingWeight > 0 ?
            (target.value - completedWeightedSum) / remainingWeight * 100 : 0;

        console.log(`🧮 Calculation for ${target.label}:`);
        console.log(`   Target: ${target.value} - CompletedSum: ${completedWeightedSum} = ${target.value - completedWeightedSum}`);
        console.log(`   (${target.value - completedWeightedSum}) / ${remainingWeight} * 100 = ${requiredGrade}`);

        const isAchievable = requiredGrade <= 100 && requiredGrade >= 0;

        // Determine effort level
        let effort;
        let message;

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