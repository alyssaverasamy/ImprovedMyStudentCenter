import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface GradePredictionCardProps {
  gradeResult: {
    grade: string;
    isPredicted: boolean;
    message?: string;
    trustworthiness?: string;
    probabilityAnalysis?: any;
    rule50Validation?: any;
  };
}

export default function GradePredictionCard({ gradeResult }: GradePredictionCardProps) {
  const { grade, isPredicted, message, trustworthiness, probabilityAnalysis, rule50Validation } = gradeResult;

  return (
    <View style={styles.container}>
      <View style={styles.gradeHeader}>
        <Text style={styles.currentGrade}>
          {isPredicted ? "Predicted Overall Grade" : "Overall Grade"}: {grade}
        </Text>
        {message && (
          <Text style={styles.trustworthiness}>
            {message}
          </Text>
        )}
        {isPredicted && trustworthiness && (
          <Text style={styles.trustworthiness}>
            Trustworthiness: {trustworthiness}
          </Text>
        )}
      </View>

      {rule50Validation && (
        <View style={styles.ruleContainer}>
          <Text style={[styles.ruleTitle, { color: rule50Validation.isValid ? '#22c55e' : '#ef4444' }]}>
            Sheridan 50/50 Rule: {rule50Validation.isValid ? "PASSED" : "VIOLATED"}
          </Text>
          {!rule50Validation.isValid && rule50Validation.message && (
            <Text style={styles.ruleError}>
              {rule50Validation.message}
            </Text>
          )}
          {rule50Validation.examAvg !== undefined && (
            <Text style={styles.ruleDetail}>
              Exam Average: {rule50Validation.examAvg.toFixed(1)}%
            </Text>
          )}
          {rule50Validation.otherAvg !== undefined && (
            <Text style={styles.ruleDetail}>
              Other Work Average: {rule50Validation.otherAvg.toFixed(1)}%
            </Text>
          )}
          {rule50Validation.overallAvg !== undefined && (
            <Text style={styles.ruleDetail}>
              Overall Average: {rule50Validation.overallAvg.toFixed(1)}%
            </Text>
          )}
        </View>
      )}

      {probabilityAnalysis && (
        <View style={styles.probabilityContainer}>
          <Text style={styles.sectionTitle}>Probability Analysis</Text>
          <Text style={[styles.passProb, { color: probabilityAnalysis.riskLevel === 'LOW' ? '#22c55e' : probabilityAnalysis.riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444' }]}>
            Pass Probability: {probabilityAnalysis.passProbability.toFixed(1)}%
          </Text>
          <Text style={styles.gradeNeeded}>
            Grade needed to pass: {probabilityAnalysis.gradeNeededToPass.toFixed(1)}%
          </Text>
          <Text style={[styles.riskLevel, { color: probabilityAnalysis.riskLevel === 'LOW' ? '#22c55e' : probabilityAnalysis.riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444' }]}>
            Risk Level: {probabilityAnalysis.riskLevel}
          </Text>
          <Text style={styles.confidence}>
            Confidence: {probabilityAnalysis.confidence}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  gradeHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  currentGrade: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1e293b',
    textAlign: 'center',
  },
  trustworthiness: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 4,
    textAlign: 'center',
  },
  ruleContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  ruleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  ruleError: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
    color: '#ef4444',
  },
  ruleDetail: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 4,
    textAlign: 'center',
  },
  probabilityContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1e293b',
    textAlign: 'center',
  },
  passProb: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  gradeNeeded: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 8,
    textAlign: 'center',
  },
  riskLevel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  confidence: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});