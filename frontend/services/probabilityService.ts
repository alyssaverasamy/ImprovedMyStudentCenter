import * as ss from 'simple-statistics';

/**
 * Generate a random number from a normal distribution using Box-Muller transform
 */
const normalRandom = (mean: number = 0, stdDev: number = 1): number => {
  let u = 0, v = 0;
  while(u === 0) u = Math.random(); // Converting [0,1) to (0,1)
  while(v === 0) v = Math.random();

  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return z * stdDev + mean;
};

export interface Evaluation {
  evaluation: string;
  weight: string;
  grade: string;
}

export interface ProbabilityResult {
  passProb: number;
  currentGrade: number;
  gradeNeededToPass: number;
  confidenceLevel: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  insights: string[];
}

/**
 * Calculate pass/fail probability using Monte Carlo simulation and statistical analysis
 * @param evaluations Array of tests and assignments with weights and grades
 * @param passingGrade Minimum grade needed to pass (default: 50)
 * @param totalWeightExpected Total weight for the course (default: 100)
 * @returns Detailed probability analysis
 */
export const calculatePassFailProbability = (
  evaluations: Evaluation[],
  passingGrade: number = 50,
  totalWeightExpected: number = 100
): ProbabilityResult => {

  // Filter completed evaluations (have both weight and grade)
  const completedEvals = evaluations.filter(evaluation =>
    evaluation.weight && evaluation.grade &&
    !isNaN(parseFloat(evaluation.weight)) &&
    !isNaN(parseFloat(evaluation.grade))
  );

  // Filter pending evaluations (have weight but no grade)
  const pendingEvals = evaluations.filter(evaluation =>
    evaluation.weight && !evaluation.grade &&
    !isNaN(parseFloat(evaluation.weight))
  );

  // Calculate total completed weight and weighted grade sum
  const completedWeight = completedEvals.reduce((sum, evaluation) =>
    sum + parseFloat(evaluation.weight), 0);

  const weightedGradeSum = completedEvals.reduce((sum, evaluation) =>
    sum + (parseFloat(evaluation.grade) * parseFloat(evaluation.weight)), 0);

  // Calculate total pending weight
  const pendingWeight = pendingEvals.reduce((sum, evaluation) =>
    sum + parseFloat(evaluation.weight), 0);

  // Calculate current grade (only from completed evaluations)
  const currentGrade = completedWeight > 0 ? weightedGradeSum / completedWeight : 0;

  // Total weight accounted for
  const totalWeight = completedWeight + pendingWeight;
  const remainingWeight = Math.max(0, totalWeightExpected - totalWeight);

  // If no pending evaluations and total weight < expected, assume remaining weight exists
  const effectiveRemainingWeight = pendingWeight > 0 ? pendingWeight : remainingWeight;

  // Calculate grade needed on remaining assessments to pass
  const gradeNeededToPass = effectiveRemainingWeight > 0
    ? (passingGrade * totalWeightExpected - weightedGradeSum) / effectiveRemainingWeight
    : passingGrade;

  // Monte Carlo simulation for pass probability
  const passProb = runMonteCarloSimulation(
    completedEvals,
    pendingEvals,
    remainingWeight,
    passingGrade,
    totalWeightExpected
  );

  // Calculate confidence level based on data completeness
  const dataCompleteness = (completedWeight + pendingWeight) / totalWeightExpected;
  const confidenceLevel = getConfidenceLevel(dataCompleteness, completedEvals.length);

  // Determine risk level
  const riskLevel = getRiskLevel(passProb, gradeNeededToPass);

  // Generate insights
  const insights = generateInsights(
    currentGrade,
    gradeNeededToPass,
    passProb,
    completedEvals,
    pendingEvals,
    passingGrade
  );

  return {
    passProb: Math.round(passProb * 100) / 100,
    currentGrade: Math.round(currentGrade * 100) / 100,
    gradeNeededToPass: Math.round(gradeNeededToPass * 100) / 100,
    confidenceLevel,
    riskLevel,
    insights
  };
};

/**
 * Run Monte Carlo simulation to estimate pass probability
 */
const runMonteCarloSimulation = (
  completedEvals: Evaluation[],
  pendingEvals: Evaluation[],
  remainingWeight: number,
  passingGrade: number,
  totalWeightExpected: number,
  simulations: number = 10000
): number => {

  if (pendingEvals.length === 0 && remainingWeight === 0) {
    // No remaining assessments - deterministic result
    const totalWeightedGrade = completedEvals.reduce((sum, evaluation) =>
      sum + (parseFloat(evaluation.grade) * parseFloat(evaluation.weight)), 0);
    const totalWeight = completedEvals.reduce((sum, evaluation) =>
      sum + parseFloat(evaluation.weight), 0);
    const finalGrade = totalWeight > 0 ? totalWeightedGrade / totalWeight : 0;
    return finalGrade >= passingGrade ? 1.0 : 0.0;
  }

  // Calculate statistics from completed evaluations for simulation
  const completedGrades = completedEvals.map(evaluation => parseFloat(evaluation.grade));
  const gradeMean = completedGrades.length > 0 ? ss.mean(completedGrades) : 75;
  const gradeStdDev = completedGrades.length > 1 ? ss.standardDeviation(completedGrades) : 15;

  let passCount = 0;

  for (let i = 0; i < simulations; i++) {
    let totalWeightedGrade = completedEvals.reduce((sum, evaluation) =>
      sum + (parseFloat(evaluation.grade) * parseFloat(evaluation.weight)), 0);

    // Simulate pending evaluations
    pendingEvals.forEach(evaluation => {
      const simulatedGrade = normalRandom(gradeMean, gradeStdDev);
      const clampedGrade = Math.max(0, Math.min(100, simulatedGrade)); // Clamp to 0-100
      totalWeightedGrade += clampedGrade * parseFloat(evaluation.weight);
    });

    // Simulate remaining weight if any
    if (remainingWeight > 0) {
      const simulatedGrade = normalRandom(gradeMean, gradeStdDev);
      const clampedGrade = Math.max(0, Math.min(100, simulatedGrade));
      totalWeightedGrade += clampedGrade * remainingWeight;
    }

    const finalGrade = totalWeightedGrade / totalWeightExpected;
    if (finalGrade >= passingGrade) {
      passCount++;
    }
  }

  return passCount / simulations;
};

/**
 * Determine confidence level based on data completeness
 */
const getConfidenceLevel = (dataCompleteness: number, completedCount: number): string => {
  if (dataCompleteness >= 0.8 && completedCount >= 3) return 'HIGH';
  if (dataCompleteness >= 0.5 && completedCount >= 2) return 'MEDIUM';
  return 'LOW';
};

/**
 * Determine risk level based on pass probability and required grade
 */
const getRiskLevel = (passProb: number, gradeNeeded: number): 'LOW' | 'MEDIUM' | 'HIGH' => {
  if (passProb >= 0.8 && gradeNeeded <= 80) return 'LOW';
  if (passProb >= 0.6 && gradeNeeded <= 90) return 'MEDIUM';
  return 'HIGH';
};

/**
 * Generate actionable insights
 */
const generateInsights = (
  currentGrade: number,
  gradeNeeded: number,
  passProb: number,
  completedEvals: Evaluation[],
  pendingEvals: Evaluation[],
  passingGrade: number
): string[] => {
  const insights: string[] = [];

  // Current performance insight
  if (currentGrade >= passingGrade + 10) {
    insights.push(`Excellent performance! Current grade (${currentGrade.toFixed(1)}%) is well above passing.`);
  } else if (currentGrade >= passingGrade) {
    insights.push(`Good performance. Current grade (${currentGrade.toFixed(1)}%) is above passing threshold.`);
  } else {
    insights.push(`Current grade (${currentGrade.toFixed(1)}%) is below passing. Improvement needed.`);
  }

  // Grade needed insight
  if (gradeNeeded > 100) {
    insights.push(`⚠️ Warning: Need ${gradeNeeded.toFixed(1)}% on remaining work - mathematically impossible to pass.`);
  } else if (gradeNeeded > 90) {
    insights.push(`⚠️ High pressure: Need ${gradeNeeded.toFixed(1)}% on remaining assessments to pass.`);
  } else if (gradeNeeded > 70) {
    insights.push(`Moderate effort required: Need ${gradeNeeded.toFixed(1)}% on remaining work to pass.`);
  } else if (gradeNeeded > 0) {
    insights.push(`Low pressure: Only need ${gradeNeeded.toFixed(1)}% on remaining assessments to pass.`);
  }

  // Probability-based insights
  if (passProb >= 0.9) {
    insights.push(`🎯 Very high confidence (${(passProb * 100).toFixed(1)}%) of passing this course.`);
  } else if (passProb >= 0.7) {
    insights.push(`✅ Good probability (${(passProb * 100).toFixed(1)}%) of passing with consistent effort.`);
  } else if (passProb >= 0.5) {
    insights.push(`⚠️ Moderate risk (${(passProb * 100).toFixed(1)}% pass probability). Consider extra effort.`);
  } else {
    insights.push(`🚨 High risk (${(passProb * 100).toFixed(1)}% pass probability). Immediate action required.`);
  }

  // Performance trend insights
  if (completedEvals.length >= 2) {
    const grades = completedEvals.map(evaluation => parseFloat(evaluation.grade));
    const trend = grades[grades.length - 1] - grades[0];
    if (trend > 5) {
      insights.push(`📈 Positive trend: Your grades are improving over time.`);
    } else if (trend < -5) {
      insights.push(`📉 Concerning trend: Your grades are declining. Consider study strategy changes.`);
    }
  }

  // Pending assessments insight
  if (pendingEvals.length > 0) {
    const pendingWeight = pendingEvals.reduce((sum, evaluation) => sum + parseFloat(evaluation.weight), 0);
    insights.push(`📋 ${pendingEvals.length} assessments remaining (${pendingWeight.toFixed(1)}% of total grade).`);
  }

  return insights;
};