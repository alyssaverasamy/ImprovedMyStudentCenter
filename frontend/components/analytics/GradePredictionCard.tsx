import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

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
  const [showProbabilityInfo, setShowProbabilityInfo] = useState(false);

  return (
    <>
      {/* Main Grade Display Card */}
      <View style={styles.gradeCard}>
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
      </View>

      {/* Sheridan 50/50 Rule Card */}
      {rule50Validation && (
        <View style={styles.ruleCard}>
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

      {/* Probability Analysis Card */}
      {probabilityAnalysis && (
        <View style={styles.probabilityCard}>
          <View style={styles.probabilityHeader}>
            <Text style={styles.sectionTitle}>Probability Analysis</Text>
            <Pressable
              style={styles.probabilityInfoButton}
              onPress={() => setShowProbabilityInfo(!showProbabilityInfo)}
            >
              <MaterialIcons name="info" size={18} color="#64748b" />
            </Pressable>
          </View>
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

          {showProbabilityInfo && (
            <View style={styles.tooltipContainer}>
              <View style={styles.tooltipItem}>
                <MaterialIcons name="analytics" size={16} color="#02B3CE" style={styles.tooltipIcon} />
                <Text style={styles.tooltipText}><Text style={styles.tooltipBold}>Pass Probability:</Text> Likelihood of achieving ≥60%</Text>
              </View>
              <View style={styles.tooltipItem}>
                <MaterialIcons name="trending-up" size={16} color="#BBCD20" style={styles.tooltipIcon} />
                <Text style={styles.tooltipText}><Text style={styles.tooltipBold}>Grade Needed:</Text> Min. avg. on remaining work</Text>
              </View>
              <View style={styles.tooltipItem}>
                <MaterialIcons name="warning" size={16} color="#DA2881" style={styles.tooltipIcon} />
                <Text style={styles.tooltipText}><Text style={styles.tooltipBold}>Risk Level:</Text> Failure risk assessment</Text>
              </View>
              <View style={styles.tooltipItem}>
                <MaterialIcons name="verified" size={16} color="#64748b" style={styles.tooltipIcon} />
                <Text style={styles.tooltipText}><Text style={styles.tooltipBold}>Confidence:</Text> Reliability of probability calculations (separate from overall trustworthiness)</Text>
              </View>
            </View>
          )}
        </View>
      )}

    </>
  );
}

const styles = StyleSheet.create({
  gradeCard: {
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
  ruleCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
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
  probabilityCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
  },
  passProb: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  gradeNeeded: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 8,
    textAlign: 'center',
  },
  riskLevel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  confidence: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  probabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  probabilityInfoButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooltipContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  tooltipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tooltipIcon: {
    marginRight: 8,
  },
  tooltipText: {
    fontSize: 12,
    color: '#64748b',
    flex: 1,
    lineHeight: 16,
  },
  tooltipBold: {
    fontWeight: 'bold',
    color: '#1e293b',
  },
});