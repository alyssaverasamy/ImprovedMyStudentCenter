// Analytics service functions

import * as ss from 'simple-statistics';
import { calculateDropClassImpact } from './analyticsCalculation.services.js';

// Default grade values
const EDUCATION_PRIORS = {
    // Grade distribution defaults
    gradeDistribution: {
        mean: 70.5,           // Historical average
        standardDeviation: 15.2,  // Historical spread
        alpha: 12.2,          // Beta distribution alpha (success)
        beta: 5.8             // Beta distribution beta (failure)
    },

    // Assessment reliability weights
    assessmentReliability: {
        "Midterm": 0.85,      // High predictive power
        "Final Exam": 0.92,   // Highest predictive power
        "Assignment": 0.45,   // Low early predictive power
        "Test": 0.72,         // Medium-high predictive power
        "Quiz": 0.35,         // Low predictive power
        "Project": 0.68       // Medium predictive power
    },

    // Time weighting factors
    temporalDecay: {
        halfLife: 30,         // Days for 50% weight reduction
        recentWeight: 2.0     // Multiplier for recent assessments
    }
};

// Grade prediction class
export class BayesianGradePredictor {
    constructor(evaluations) {
        this.evaluations = evaluations || [];
        this.completedEvaluations = this.evaluations.filter(e =>
            e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
        );
    }

    // Calculate grade prediction
    predict() {
        if (this.completedEvaluations.length === 0) {
            return {
                prediction: EDUCATION_PRIORS.gradeDistribution.mean,
                confidence: 0,
                interval: [0, 100],
                method: "PRIOR_ONLY"
            };
        }

        // Convert grades to beta distribution parameters
        const { alpha, beta } = this.calculatePosteriorParameters();

        // Calculate posterior mean and variance
        const posteriorMean = (alpha / (alpha + beta)) * 100;
        const posteriorVariance = (alpha * beta) / (Math.pow(alpha + beta, 2) * (alpha + beta + 1)) * 10000;

        // Calculate confidence intervals using beta distribution
        const confidence = this.calculateConfidence();
        const interval = this.calculateConfidenceInterval(alpha, beta);

        return {
            prediction: posteriorMean,
            confidence: confidence,
            interval: interval,
            variance: posteriorVariance,
            method: "BAYESIAN_POSTERIOR",
            parameters: { alpha, beta }
        };
    }

    // Calculate distribution parameters
    calculatePosteriorParameters() {
        // Initialize with defaults
        let alpha = EDUCATION_PRIORS.gradeDistribution.alpha;
        let beta = EDUCATION_PRIORS.gradeDistribution.beta;

        // Update with evaluation data
        this.completedEvaluations.forEach(evaluation => {
            const grade = parseFloat(evaluation.grade);
            const reliability = this.getAssessmentReliability(evaluation.evaluation);
            const temporalWeight = this.getTemporalWeight(evaluation);

            // Calculate weighted grade scores
            const successWeight = (grade / 100) * reliability * temporalWeight;
            const failureWeight = ((100 - grade) / 100) * reliability * temporalWeight;

            alpha += successWeight;
            beta += failureWeight;
        });

        return { alpha, beta };
    }

    // Get assessment reliability score
    getAssessmentReliability(assessmentName) {
        // Find assessment reliability score
        for (const [type, reliability] of Object.entries(EDUCATION_PRIORS.assessmentReliability)) {
            if (assessmentName.toLowerCase().includes(type.toLowerCase())) {
                return reliability;
            }
        }
        return 0.5; // Default reliability
    }

    // Calculate time weight
    getTemporalWeight(evaluation) {
        // Weight later assessments higher
        const assessmentOrder = this.completedEvaluations.indexOf(evaluation);
        const totalAssessments = this.completedEvaluations.length;

        // Linear weight increase
        return 0.5 + (assessmentOrder / totalAssessments) * 1.5;
    }

    // Calculate prediction confidence
    calculateConfidence() {
        if (this.completedEvaluations.length === 0) return 0;

        // Calculate sample confidence
        const sampleSize = this.completedEvaluations.length;
        const reliabilitySum = this.completedEvaluations.reduce((sum, evaluation) =>
            sum + this.getAssessmentReliability(evaluation.evaluation), 0);

        const averageReliability = reliabilitySum / sampleSize;

        // Combine confidence factors
        const sampleConfidence = 1 - Math.exp(-sampleSize / 3); // Max at 1
        const reliabilityConfidence = averageReliability;

        return Math.min(95, sampleConfidence * reliabilityConfidence * 100);
    }

    // Calculate confidence interval
    calculateConfidenceInterval(alpha, beta) {
        // Calculate confidence interval
        const lowerPercentile = this.betaPercentile(alpha, beta, 0.025);
        const upperPercentile = this.betaPercentile(alpha, beta, 0.975);

        return [lowerPercentile * 100, upperPercentile * 100];
    }

    // Normal distribution function
    probit(p) {
        // Normal distribution approximation
        if (p === 0) return -Infinity;
        if (p === 1) return Infinity;
        if (p === 0.5) return 0;

        const c = [2.515517, 0.802853, 0.010328];
        const d = [1.432788, 0.189269, 0.001308];

        let x;
        if (p < 0.5) {
            const t = Math.sqrt(-2 * Math.log(p));
            x = -(t - (c[0] + c[1] * t + c[2] * t * t) /
                (1 + d[0] * t + d[1] * t * t + d[2] * t * t * t));
        } else {
            const t = Math.sqrt(-2 * Math.log(1 - p));
            x = t - (c[0] + c[1] * t + c[2] * t * t) /
                (1 + d[0] * t + d[1] * t * t + d[2] * t * t * t);
        }

        return x;
    }

    // Beta distribution calculation
    betaPercentile(alpha, beta, p) {
        // Normal approximation method
        const mean = alpha / (alpha + beta);
        const variance = (alpha * beta) / (Math.pow(alpha + beta, 2) * (alpha + beta + 1));
        const stdDev = Math.sqrt(variance);

        // Calculate z-score
        const zScore = this.probit(p);
        const result = mean + zScore * stdDev;

        return Math.max(0, Math.min(1, result));
    }
}

// Monte Carlo simulation class
export class MonteCarloSimulator {
    constructor(evaluations, numSimulations = 10000) {
        this.evaluations = evaluations;
        this.numSimulations = numSimulations;
        this.predictor = new BayesianGradePredictor(evaluations);
        this.spare = null; // Normal sampling cache
    }

    // Run simulation for grades
    simulate() {
        const { alpha, beta } = this.predictor.calculatePosteriorParameters();
        const simulations = [];

        // Generate simulation samples
        for (let i = 0; i < this.numSimulations; i++) {
            const sample = this.sampleFromBeta(alpha, beta) * 100;
            simulations.push(sample);
        }

        return this.analyzeSimulations(simulations);
    }

    // Sample from beta distribution
    sampleFromBeta(alpha, beta) {
        // Gamma ratio method
        const gamma1 = this.sampleFromGamma(alpha);
        const gamma2 = this.sampleFromGamma(beta);

        return gamma1 / (gamma1 + gamma2);
    }

    // Sample from normal distribution
    sampleFromNormal() {
        if (this.spare !== null) {
            const temp = this.spare;
            this.spare = null;
            return temp;
        }

        const u = Math.random();
        const v = Math.random();
        const mag = Math.sqrt(-2 * Math.log(u));
        const z0 = mag * Math.cos(2 * Math.PI * v);
        const z1 = mag * Math.sin(2 * Math.PI * v);

        this.spare = z1;
        return z0;
    }

    // Sample from gamma distribution
    sampleFromGamma(shape) {
        if (shape >= 1) {
            const d = shape - 1/3; // Shape parameter
            const c = 1 / Math.sqrt(9 * d); // Scale parameter

            while (true) {
                let x, v;
                do {
                    x = this.sampleFromNormal();
                    v = 1 + c * x;
                } while (v <= 0);

                v = v * v * v;
                const u = Math.random();

                if (u < 1 - 0.0331 * x * x * x * x) {
                    return d * v;
                }

                if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) {
                    return d * v;
                }
            }
        } else {
            // Shape transformation method
            return this.sampleFromGamma(shape + 1) * Math.pow(Math.random(), 1/shape);
        }
    }

    // Analyze simulation data
    analyzeSimulations(simulations) {
        simulations.sort((a, b) => a - b);

        return {
            mean: ss.mean(simulations),
            median: ss.median(simulations),
            mode: ss.mode(simulations),
            standardDeviation: ss.standardDeviation(simulations),
            skewness: ss.sampleSkewness(simulations),
            kurtosis: ss.sampleKurtosis(simulations),
            percentiles: {
                p5: ss.quantile(simulations, 0.05),
                p25: ss.quantile(simulations, 0.25),
                p75: ss.quantile(simulations, 0.75),
                p95: ss.quantile(simulations, 0.95)
            },
            passFailProbability: this.calculatePassFailProbability(simulations)
        };
    }

    // Calculate pass probability
    calculatePassFailProbability(simulations) {
        const passingGrades = simulations.filter(grade => grade >= 50);
        const passProbability = (passingGrades.length / simulations.length) * 100;

        // Calculate risk level
        let riskLevel;
        if (passProbability >= 85) riskLevel = "LOW";
        else if (passProbability >= 65) riskLevel = "MEDIUM";
        else if (passProbability >= 35) riskLevel = "HIGH";
        else riskLevel = "CRITICAL";

        return {
            passProbability,
            riskLevel,
            confidenceInterval: [
                ss.quantile(passingGrades.length > 0 ? passingGrades : [0], 0.025),
                ss.quantile(passingGrades.length > 0 ? passingGrades : [0], 0.975)
            ]
        };
    }
}

// Drop class analysis
export class TOPSISAnalyzer {
    constructor(currentClasses, targetClassIndex) {
        this.currentClasses = currentClasses;
        this.targetClassIndex = targetClassIndex;
        this.criteria = ['gpa_impact', 'schedule_flexibility', 'prerequisite_chain', 'workload_reduction'];
        this.weights = [0.55, 0.1, 0.3, 0.05]; // Importance weights - prioritize GPA and course availability
    }

    // Main analysis function
    analyze() {
        if (!this.currentClasses || this.targetClassIndex < 0) {
            return {
                recommendation: "INSUFFICIENT_DATA",
                score: 0,
                criteria: {},
                explanation: "No class data available"
            };
        }

        const decisionMatrix = this.buildDecisionMatrix();
        const normalizedMatrix = this.normalizeMatrix(decisionMatrix);
        const weightedMatrix = this.applyWeights(normalizedMatrix);
        const idealSolutions = this.calculateIdealSolutions(weightedMatrix);
        const distances = this.calculateDistances(weightedMatrix, idealSolutions);
        const closenessScore = this.calculateCloseness(distances);

        return {
            recommendation: this.generateRecommendation(closenessScore),
            score: closenessScore,
            criteria: this.evaluateCriteria(),
            distances: distances,
            explanation: this.generateExplanation(closenessScore)
        };
    }

    // Build decision matrix
    buildDecisionMatrix() {
        const matrix = [];

        // Calculate keep vs drop metrics
        const keepScenario = this.calculateKeepScenario();
        const dropScenario = this.calculateDropScenario();

        matrix.push(keepScenario);
        matrix.push(dropScenario);

        return matrix;
    }

    // Calculate keep scenario
    calculateKeepScenario() {
        const targetClass = this.currentClasses[this.targetClassIndex];
        const evaluations = this.getAllEvaluations(targetClass);

        const completedEvaluations = evaluations.filter(e =>
            e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
        );

        let actualGrade = 0;
        if (completedEvaluations.length > 0) {
            let completedWeightedSum = 0;
            let completedTotalWeight = 0;

            completedEvaluations.forEach(evaluation => {
                const weight = parseFloat(evaluation.weight) || 0;
                const grade = parseFloat(evaluation.grade) || 0;
                completedWeightedSum += (weight * grade) / 100;
                completedTotalWeight += weight;
            });

            actualGrade = completedTotalWeight > 0 ? (completedWeightedSum / completedTotalWeight) * 100 : 0;
        }

        return [
            this.calculateGPAImpact(actualGrade, false),
            this.calculateScheduleFlexibility(false),
            this.calculatePrerequisiteChain(targetClass, false),
            this.calculateWorkloadReduction(false)
        ];
    }

    // Calculate drop scenario
    calculateDropScenario() {
        return [
            this.calculateGPAImpact(0, true), // Drop
            this.calculateScheduleFlexibility(true),
            this.calculatePrerequisiteChain(this.currentClasses[this.targetClassIndex], true),
            this.calculateWorkloadReduction(true)
        ];
    }

    convertToGradePoint(numericalGrade) {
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
    }

    calculateGPAImpact(predictedGrade, isDrop) {
        const gradePoints = this.convertToGradePoint(predictedGrade);

        if (isDrop) {
            return gradePoints < 2.0 ? 0.8 : 0.3;
        }

        return Math.min(1.0, gradePoints / 4.0);
    }

    // Calculate schedule flexibility
    calculateScheduleFlexibility(isDrop) {
        if (isDrop) {
            // Provides schedule flexibility
            return 0.7;
        }
        return 0.3; // Reduces flexibility
    }

    // Calculate prerequisite impact
    calculatePrerequisiteChain(targetClass, isDrop) {
        // Simplified prerequisite check
        if (isDrop) {
            // May delay graduation
            return 0.4; // Moderate impact
        }
        return 0.6; // Maintains progress
    }

    // Calculate workload reduction
    calculateWorkloadReduction(isDrop) {
        if (isDrop) {
            // Reduces workload stress
            return 0.8;
        }
        return 0.2; // High workload
    }

    // Normalize matrix values
    normalizeMatrix(matrix) {
        const normalized = [];
        const numCriteria = matrix[0].length;

        for (let j = 0; j < numCriteria; j++) {
            const columnSum = Math.sqrt(matrix.reduce((sum, row) => sum + Math.pow(row[j], 2), 0));

            for (let i = 0; i < matrix.length; i++) {
                if (!normalized[i]) normalized[i] = [];
                normalized[i][j] = matrix[i][j] / columnSum;
            }
        }

        return normalized;
    }

    // Apply weights to matrix
    applyWeights(normalizedMatrix) {
        return normalizedMatrix.map(row =>
            row.map((value, j) => value * this.weights[j])
        );
    }

    // Calculate ideal solutions
    calculateIdealSolutions(weightedMatrix) {
        const numCriteria = weightedMatrix[0].length;
        const positive = [];
        const negative = [];

        for (let j = 0; j < numCriteria; j++) {
            const column = weightedMatrix.map(row => row[j]);
            positive[j] = Math.max(...column);
            negative[j] = Math.min(...column);
        }

        return { positive, negative };
    }

    // Calculate distances
    calculateDistances(weightedMatrix, idealSolutions) {
        return weightedMatrix.map(row => {
            const distanceToPositive = Math.sqrt(
                row.reduce((sum, value, j) =>
                    sum + Math.pow(value - idealSolutions.positive[j], 2), 0)
            );

            const distanceToNegative = Math.sqrt(
                row.reduce((sum, value, j) =>
                    sum + Math.pow(value - idealSolutions.negative[j], 2), 0)
            );

            return { positive: distanceToPositive, negative: distanceToNegative };
        });
    }

    // Calculate closeness score
    calculateCloseness(distances) {
        const dropDistances = distances[1]; // Drop scenario
        return dropDistances.negative / (dropDistances.positive + dropDistances.negative);
    }

    // Generate recommendation
    generateRecommendation(score) {
        if (score > 0.7) return "STRONGLY_RECOMMEND_DROP";
        if (score > 0.5) return "RECOMMEND_DROP";
        if (score > 0.3) return "NEUTRAL";
        return "RECOMMEND_KEEP";
    }

    // Evaluate criteria
    evaluateCriteria() {
        const targetClass = this.currentClasses[this.targetClassIndex];
        const evaluations = this.getAllEvaluations(targetClass);

        const completedEvaluations = evaluations.filter(e =>
            e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
        );

        let actualGrade = 0;
        let confidence = 0;

        if (completedEvaluations.length > 0) {
            let completedWeightedSum = 0;
            let completedTotalWeight = 0;

            completedEvaluations.forEach(evaluation => {
                const weight = parseFloat(evaluation.weight) || 0;
                const grade = parseFloat(evaluation.grade) || 0;
                completedWeightedSum += (weight * grade) / 100;
                completedTotalWeight += weight;
            });

            actualGrade = completedTotalWeight > 0 ? (completedWeightedSum / completedTotalWeight) * 100 : 0;
            confidence = Math.min(95, completedTotalWeight);
        }

        return {
            gpa_impact: {
                score: this.calculateGPAImpact(actualGrade, true),
                predicted_grade: actualGrade,
                confidence: confidence
            },
            schedule_flexibility: {
                score: this.calculateScheduleFlexibility(true),
                time_freed: "Varies by class schedule"
            },
            prerequisite_chain: {
                score: this.calculatePrerequisiteChain(targetClass, true),
                impact: "May delay graduation"
            },
            workload_reduction: {
                score: this.calculateWorkloadReduction(true),
                stress_relief: "Significant"
            }
        };
    }

    // Get class evaluations
    getAllEvaluations(currentClass) {
        return [
            currentClass.midterm,
            currentClass.final,
            ...currentClass.tests,
            ...currentClass.assignments
        ].filter(Boolean);
    }

    // Generate explanation
    generateExplanation(score) {
        const explanations = [];

        if (score > 0.7) {
            explanations.push("Strong mathematical evidence supports dropping this class");
            explanations.push("Predicted grade likely to negatively impact GPA");
        } else if (score > 0.5) {
            explanations.push("Moderate evidence suggests dropping may be beneficial");
            explanations.push("Consider personal circumstances and degree requirements");
        } else if (score > 0.3) {
            explanations.push("Borderline case - dropping vs keeping are roughly equivalent");
            explanations.push("Decision should factor in non-academic considerations");
        } else {
            explanations.push("Evidence suggests keeping the class is optimal");
            explanations.push("Predicted performance supports maintaining enrollment");
        }

        return explanations.join("; ");
    }
}

// Trustworthiness calculator
export class TrustworthinessCalculator {
    constructor(evaluations) {
        this.evaluations = evaluations || [];
        this.completedEvaluations = this.evaluations.filter(e =>
            e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
        );
    }

    // Calculate trustworthiness score
    calculate() {
        if (this.completedEvaluations.length === 0) {
            return {
                score: 0,
                components: {
                    informationContent: 0,
                    samplePower: 0,
                    assessmentQuality: 0,
                    temporalRelevance: 0
                },
                explanation: "No data available for analysis"
            };
        }

        const components = {
            informationContent: this.calculateInformationContent(),
            samplePower: this.calculateStatisticalPower(),
            assessmentQuality: this.calculateAssessmentQuality(),
            temporalRelevance: this.calculateTemporalRelevance()
        };

        // Combine trustworthiness factors
        const weights = {
            informationContent: 0.3,
            samplePower: 0.25,
            assessmentQuality: 0.25,
            temporalRelevance: 0.2
        };

        const score = Object.entries(components).reduce((sum, [key, value]) =>
            sum + value * weights[key], 0);

        return {
            score: Math.min(100, Math.max(0, score)),
            components,
            explanation: this.generateExplanation(components)
        };
    }

    // Calculate information content
    calculateInformationContent() {
        const grades = this.completedEvaluations.map(e => parseFloat(e.grade));

        // Create grade bins
        const bins = [0, 50, 60, 70, 80, 90, 100];
        const distribution = this.calculateDistribution(grades, bins);

        // Calculate entropy
        const entropy = distribution.reduce((sum, p) => {
            if (p > 0) sum -= p * Math.log2(p);
            return sum;
        }, 0);

        // Normalize entropy
        const maxEntropy = Math.log2(bins.length - 1);
        const normalizedEntropy = entropy / maxEntropy;

        // More entropy = more trustworthiness
        return normalizedEntropy * 100;
    }

    // Calculate grade distribution
    calculateDistribution(grades, bins) {
        const counts = new Array(bins.length - 1).fill(0);

        grades.forEach(grade => {
            for (let i = 0; i < bins.length - 1; i++) {
                if (grade >= bins[i] && grade < bins[i + 1]) {
                    counts[i]++;
                    break;
                }
            }
        });

        const total = grades.length;
        return counts.map(count => count / total);
    }

    /**
     * Calculate statistical power based on sample size
     */
    calculateStatisticalPower() {
        const n = this.completedEvaluations.length;

        // Calculate statistical power
        const effectSize = 0.5; // Effect size
        const alpha = 0.05;     // Significance level

        // Power calculation
        const power = 1 - Math.exp(-Math.pow(effectSize, 2) * n / 2);

        return Math.min(100, power * 100);
    }

    // Calculate assessment quality
    calculateAssessmentQuality() {
        const reliabilities = this.completedEvaluations.map(evaluation => {
            const predictor = new BayesianGradePredictor([]);
            return predictor.getAssessmentReliability(evaluation.evaluation);
        });

        const averageReliability = ss.mean(reliabilities);
        return averageReliability * 100;
    }

    // Calculate temporal relevance
    calculateTemporalRelevance() {
        // Recent assessments more relevant
        const totalAssessments = this.completedEvaluations.length;

        let weightedSum = 0;
        let totalWeight = 0;

        this.completedEvaluations.forEach((evaluation, index) => {
            const recencyWeight = (index + 1) / totalAssessments; // Recent = higher weight
            weightedSum += recencyWeight;
            totalWeight += 1;
        });

        const averageRecency = weightedSum / totalWeight;
        return averageRecency * 100;
    }

    // Generate explanation
    generateExplanation(components) {
        const explanations = [];

        if (components.informationContent > 80) {
            explanations.push("High information content from diverse grade distribution");
        } else if (components.informationContent < 40) {
            explanations.push("Low information content - grades are too similar");
        }

        if (components.samplePower > 80) {
            explanations.push("Strong statistical power from adequate sample size");
        } else if (components.samplePower < 40) {
            explanations.push("Weak statistical power - need more assessments");
        }

        if (components.assessmentQuality > 80) {
            explanations.push("High-quality predictive assessments");
        } else if (components.assessmentQuality < 40) {
            explanations.push("Low-quality assessments with poor predictive power");
        }

        return explanations.join("; ");
    }
}

// Risk assessment calculator
export class RiskAssessmentCalculator {
    constructor(evaluations) {
        this.evaluations = evaluations || [];
        this.completedEvaluations = this.evaluations.filter(e =>
            e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
        );
    }

    // Main risk assessment function
    assess() {
        if (this.completedEvaluations.length === 0) {
            return {
                overallRisk: "UNKNOWN",
                valueAtRisk: null,
                conditionalVaR: null,
                riskMetrics: {},
                explanation: "Insufficient data for risk assessment"
            };
        }

        const simulator = new MonteCarloSimulator(this.evaluations, 10000);
        const simulationData = simulator.simulate();

        // Get simulation data
        const { alpha, beta } = simulator.predictor.calculatePosteriorParameters();
        const rawSimulations = [];
        for (let i = 0; i < 10000; i++) {
            const sample = simulator.sampleFromBeta(alpha, beta) * 100;
            rawSimulations.push(sample);
        }

        const var95 = this.calculateValueAtRisk(simulationData.percentiles, 0.95);
        const var99 = this.calculateValueAtRisk(simulationData.percentiles, 0.99);
        const cvar95 = this.calculateConditionalVaR(rawSimulations, 0.95);

        const riskLevel = this.categorizeRisk(var95);

        return {
            overallRisk: riskLevel,
            valueAtRisk: {
                var95: var95,
                var99: var99
            },
            conditionalVaR: cvar95,
            riskMetrics: this.calculateRiskMetrics(simulationData),
            explanation: this.generateRiskExplanation(riskLevel, var95)
        };
    }

    // Calculate value at risk
    calculateValueAtRisk(percentiles, confidenceLevel) {
        const alpha = 1 - confidenceLevel;
        if (confidenceLevel === 0.95) {
            return 50 - percentiles.p5; // Risk below 5th percentile
        } else if (confidenceLevel === 0.99) {
            // Approximate 1st percentile
            const p1_approx = percentiles.p5 - (percentiles.p25 - percentiles.p5) * 0.5;
            return 50 - p1_approx;
        }
        return null;
    }

    // Calculate conditional value at risk
    calculateConditionalVaR(rawSimulations, confidenceLevel) {
        const alpha = 1 - confidenceLevel;
        const sortedGrades = [...rawSimulations].sort((a, b) => a - b);
        const cutoffIndex = Math.floor(sortedGrades.length * alpha);

        if (cutoffIndex === 0) return 0;

        const tailGrades = sortedGrades.slice(0, cutoffIndex);
        const expectedShortfall = tailGrades.reduce((sum, grade) => sum + grade, 0) / tailGrades.length;

        return 50 - expectedShortfall; // Risk measure from passing grade
    }

    // Calculate additional risk metrics
    calculateRiskMetrics(simulations) {
        const downside = simulations.percentiles.p25; // First quartile risk
        const volatility = simulations.standardDeviation;
        const sharpeRatio = (simulations.mean - 50) / volatility; // Risk-adjusted performance

        return {
            downsideRisk: Math.max(0, 50 - downside),
            volatility: volatility,
            sharpeRatio: sharpeRatio,
            skewness: simulations.skewness,
            kurtosis: simulations.kurtosis,
            probabilityOfFailure: 100 - simulations.passFailProbability.passProbability
        };
    }

    // Categorize overall risk level
    categorizeRisk(var95) {
        if (var95 > 30) return "CRITICAL";
        if (var95 > 20) return "HIGH";
        if (var95 > 10) return "MEDIUM";
        if (var95 > 5) return "LOW";
        return "MINIMAL";
    }

    // Generate risk explanation
    generateRiskExplanation(riskLevel, var95) {
        const explanations = [];

        switch(riskLevel) {
            case "CRITICAL":
                explanations.push("Extremely high risk of academic failure");
                explanations.push(`95% confidence: grade could fall ${var95.toFixed(1)} points below expectations`);
                break;
            case "HIGH":
                explanations.push("Significant risk of underperformance");
                explanations.push("Consider intervention strategies immediately");
                break;
            case "MEDIUM":
                explanations.push("Moderate risk with room for improvement");
                explanations.push("Monitor performance closely");
                break;
            case "LOW":
                explanations.push("Low risk with stable performance expected");
                break;
            default:
                explanations.push("Minimal risk with strong performance indicators");
        }

        return explanations.join("; ");
    }
}

// Calculate current grade
const calculateActualGrade = (evaluations) => {
    const completedEvaluations = evaluations.filter(e =>
        e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
    );

    if (completedEvaluations.length === 0) {
        return null; // No grades entered
    }

    const totalWeight = completedEvaluations.reduce((sum, evaluation) => {
        return sum + parseFloat(evaluation.weight);
    }, 0);

    if (totalWeight === 0) {
        return null; // No weights
    }

    const weightedSum = completedEvaluations.reduce((sum, evaluation) => {
        const grade = parseFloat(evaluation.grade);
        const weight = parseFloat(evaluation.weight);
        return sum + (grade * weight / 100);
    }, 0);

    return (weightedSum / totalWeight) * 100;
};

// Main analytics function
export const calculateAdvancedGrade = (evaluations) => {
    // Get actual grade
    const actualGrade = calculateActualGrade(evaluations);

    // Check available data
    const completedEvaluations = evaluations.filter(e =>
        e.grade && e.grade.trim() !== "" && !isNaN(parseFloat(e.grade))
    );

    // Handle no grades case
    if (completedEvaluations.length === 0) {
        return {
            grade: "No grades",
            actualGrade: null,
            predictedGrade: null,
            isPredicted: false,
            confidence: 0,
            trustworthiness: "0.0%",
            message: "No evaluations completed yet",
            method: "NO_DATA"
        };
    }

    const predictor = new BayesianGradePredictor(evaluations);
    const simulator = new MonteCarloSimulator(evaluations);
    const trustCalculator = new TrustworthinessCalculator(evaluations);
    const riskCalculator = new RiskAssessmentCalculator(evaluations);

    const bayesianResult = predictor.predict();
    const simulationResult = simulator.simulate();
    const trustworthiness = trustCalculator.calculate();
    const riskAssessment = riskCalculator.assess();

    // Format trustworthiness percentage
    const formattedTrustworthiness = `${trustworthiness.score.toFixed(1)}%`;

    // Get pass probability
    const passProb = simulationResult.passFailProbability.passProbability;

    // Calculate grade needed
    const remainingEvaluations = evaluations.filter(e =>
        !e.grade || e.grade.trim() === "" || isNaN(parseFloat(e.grade))
    );

    let gradeNeededToPass = 0;
    if (remainingEvaluations.length > 0 && actualGrade !== null) {
        const completedWeightedSum = completedEvaluations.reduce((sum, evaluation) => {
            const grade = parseFloat(evaluation.grade);
            const weight = parseFloat(evaluation.weight);
            return sum + (grade * weight / 100);
        }, 0);

        const remainingWeight = remainingEvaluations.reduce((sum, evaluation) => {
            return sum + parseFloat(evaluation.weight);
        }, 0);

        if (remainingWeight > 0) {
            gradeNeededToPass = Math.max(0, (50 - completedWeightedSum) / (remainingWeight / 100));
        }
    }

    // Check prediction status
    const hasRemainingWork = remainingEvaluations.length > 0;
    const displayGrade = hasRemainingWork ? bayesianResult.prediction : actualGrade;

    return {
        grade: `${displayGrade.toFixed(1)}%`,
        actualGrade: actualGrade ? `${actualGrade.toFixed(1)}%` : null,
        predictedGrade: hasRemainingWork ? `${bayesianResult.prediction.toFixed(1)}%` : null,
        isPredicted: hasRemainingWork,
        confidence: bayesianResult.confidence,
        trustworthiness: formattedTrustworthiness,
        probabilityAnalysis: {
            passProbability: passProb,
            riskLevel: simulationResult.passFailProbability.riskLevel,
            gradeNeededToPass: gradeNeededToPass,
            confidence: `${bayesianResult.confidence.toFixed(1)}%`
        },
        bayesianAnalysis: bayesianResult,
        monteCarloAnalysis: simulationResult,
        trustworthinessAnalysis: trustworthiness,
        riskAssessment: riskAssessment,
        method: "ADVANCED_BAYESIAN_MONTE_CARLO_TOPSIS_VAR"
    };
};

// Advanced drop class analysis function
export const calculateAdvancedDropAnalysis = (currentClasses, targetClassIndex) => {
    const topsisAnalyzer = new TOPSISAnalyzer(currentClasses, targetClassIndex);
    const topsisResult = topsisAnalyzer.analyze();

    const dropImpactAnalysis = calculateDropClassImpact(currentClasses, targetClassIndex);

    const targetClass = currentClasses[targetClassIndex];
    const evaluations = [
        targetClass.midterm,
        targetClass.final,
        ...targetClass.tests,
        ...targetClass.assignments
    ].filter(Boolean);

    const gradeAnalysis = calculateAdvancedGrade(evaluations);

    const decision = topsisResult.recommendation.includes("DROP") ? "DROP" : "KEEP";

    const factors = {
        gpaImpact: {
            termChange: dropImpactAnalysis.impact.termGPAChange,
            cumulativeChange: dropImpactAnalysis.impact.cumulativeGPAChange,
            weight: 0.55,
            impact: dropImpactAnalysis.impact.termGPAChange > 0 ? "POSITIVE" : "NEGATIVE",
            advancedScore: topsisResult.criteria.gpa_impact?.score || 0,
            predictedGrade: topsisResult.criteria.gpa_impact?.predicted_grade || 0,
            confidence: topsisResult.criteria.gpa_impact?.confidence || 0
        },
        courseOffering: {
            nextOffering: "Next semester",
            isOncePerYear: false,
            graduationDelay: 0,
            weight: 0.25,
            impact: "NEGATIVE",
            advancedScore: topsisResult.criteria.prerequisite_chain?.score || 0
        },
        prerequisiteChain: {
            dependentCourses: [],
            blockedCourses: 0,
            cascadeDelay: 0,
            weight: 0.25,
            impact: topsisResult.criteria.prerequisite_chain?.impact || "NEUTRAL",
            advancedScore: topsisResult.criteria.prerequisite_chain?.score || 0
        },
        creditImpact: {
            creditsLost: 3,
            weight: 0.15,
            impact: "NEGATIVE",
            advancedScore: topsisResult.criteria.workload_reduction?.score || 0
        }
    };

    // Generate pros and cons from TOPSIS explanation
    const explanation = topsisResult.explanation || "";
    const pros = [];
    const cons = [];

    if (decision === "DROP") {
        pros.push("Reduces academic workload stress");
        pros.push("Prevents negative GPA impact from poor performance");
        if (topsisResult.criteria.schedule_flexibility?.score > 0.6) {
            pros.push("Provides schedule flexibility for other priorities");
        }
    } else {
        pros.push("Maintains progress toward graduation");
        pros.push("Keeps prerequisite chain intact");
        if (gradeAnalysis.probabilityAnalysis.passProbability > 50) {
            pros.push(`${gradeAnalysis.probabilityAnalysis.passProbability.toFixed(1)}% probability of passing`);
        }
    }

    if (decision === "DROP") {
        cons.push("Delays graduation timeline");
        cons.push("Loss of credit hours and financial investment");
    } else {
        const actualGrade = dropImpactAnalysis.targetClass.predictedGrade;
        if (actualGrade < 65) {
            cons.push("Risk of poor grade affecting GPA");
        }
        if (gradeAnalysis.riskAssessment.overallRisk === "HIGH" || gradeAnalysis.riskAssessment.overallRisk === "CRITICAL") {
            cons.push(`${gradeAnalysis.riskAssessment.overallRisk.toLowerCase()} academic risk level`);
        }
    }

    return {
        decision,
        confidence: topsisResult.score * 100,
        factors,
        pros,
        cons,
        // Advanced analytics data
        topsisAnalysis: topsisResult,
        currentGradeAnalysis: gradeAnalysis,
        advancedRecommendation: {
            algorithm: "TOPSIS_MULTI_CRITERIA_DECISION_ANALYSIS",
            criteria_scores: topsisResult.criteria,
            mathematical_confidence: topsisResult.score,
            risk_assessment: gradeAnalysis.riskAssessment,
            bayesian_prediction: gradeAnalysis.bayesianAnalysis
        },
        method: "ADVANCED_TOPSIS_WITH_BAYESIAN_RISK_ANALYSIS"
    };
};