import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MinimumEffortAnalysis {
  scenarios: Array<{
    targetLabel: string;
    effort: string;
    message: string;
    isAchievable: boolean;
    requiredGrade: number;
  }>;
  currentGrade: number;
  remainingWeight: number;
}

interface GradeTargetCardProps {
  minimumEffortAnalysis: MinimumEffortAnalysis;
}

export default function GradeTargetCard({ minimumEffortAnalysis }: GradeTargetCardProps) {
  return (
    <View style={styles.container}>
      {minimumEffortAnalysis.scenarios.length > 0 ? (
        <View style={styles.effortContainer}>
          <View style={styles.effortHeader}>
            <Text style={styles.effortHeaderText}>
              Current Progress: {minimumEffortAnalysis.currentGrade.toFixed(1)}%
            </Text>
            <Text style={styles.effortSubheader}>
              {minimumEffortAnalysis.remainingWeight.toFixed(0)}% of grade remaining
            </Text>
          </View>

          {minimumEffortAnalysis.scenarios.map((scenario, index) => (
            <View key={index} style={[
              styles.effortScenario,
              {
                backgroundColor: scenario.isAchievable ?
                  (scenario.effort === "MINIMAL" ? "#f0f9f0" :
                   scenario.effort === "LOW" ? "#f8f9fa" :
                   scenario.effort === "MODERATE" ? "#fff8e1" :
                   scenario.effort === "HIGH" ? "#fef0f0" : "#f3e5f5") :
                  "#f5f5f5"
              }
            ]}>
              <View style={styles.effortScenarioHeader}>
                <Text style={styles.effortTarget}>{scenario.targetLabel}</Text>
                <Text style={[
                  styles.effortLevel,
                  {
                    color: !scenario.isAchievable ? "#64748b" :
                           scenario.effort === "MINIMAL" ? "#22c55e" :
                           scenario.effort === "LOW" ? "#3b82f6" :
                           scenario.effort === "MODERATE" ? "#f59e0b" :
                           scenario.effort === "HIGH" ? "#ef4444" : "#8b5cf6"
                  }
                ]}>
                  {scenario.effort}
                </Text>
              </View>
              <Text style={[
                styles.effortMessage,
                { color: scenario.isAchievable ? "#1e293b" : "#64748b" }
              ]}>
                {scenario.message}
              </Text>
              {scenario.isAchievable && scenario.requiredGrade >= 0 && (
                <Text style={styles.effortDetail}>
                  Required average: {scenario.requiredGrade.toFixed(1)}%
                </Text>
              )}
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.noDataText}>
          Enter evaluation weights to see grade targets
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1e293b',
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
    lineHeight: 20,
  },
  effortContainer: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  effortHeader: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  effortHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  effortSubheader: {
    fontSize: 14,
    color: '#64748b',
  },
  effortScenario: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  effortScenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  effortTarget: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  effortLevel: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  effortMessage: {
    fontSize: 14,
    marginBottom: 4,
    lineHeight: 18,
  },
  effortDetail: {
    fontSize: 12,
    color: '#64748b',
    fontStyle: 'italic',
  },
  noDataText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
});