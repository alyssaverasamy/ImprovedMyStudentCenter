import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import Slider from '@react-native-community/slider';

interface WhatIfScenariosCardProps {
  scenarioEvaluations: any[];
  scenarioResult: {
    grade: string;
    isPredicted: boolean;
    message?: string;
    trustworthiness?: string;
  };
  onUpdateScenarioGrade: (evaluationIndex: number, newGrade: string) => void;
}

export default function WhatIfScenariosCard({
  scenarioEvaluations,
  scenarioResult,
  onUpdateScenarioGrade
}: WhatIfScenariosCardProps) {

  return (
    <View style={styles.container}>
      <View style={styles.scenarioResultContainer}>
        <Text style={styles.scenarioResultTitle}>Scenario Overall Grade:</Text>
        <Text style={styles.scenarioResultGrade}>
          {scenarioResult.grade}%
          {scenarioResult.isPredicted && (
            <Text style={styles.scenarioResultPredicted}> (Predicted)</Text>
          )}
        </Text>
        {scenarioResult.trustworthiness && (
          <Text style={styles.scenarioResultTrust}>
            Trustworthiness: {scenarioResult.trustworthiness}
          </Text>
        )}
      </View>

      <View style={styles.slidersContainer}>
        {scenarioEvaluations.map((evaluation, index) => (
          <View key={index} style={styles.sliderRow}>
            <View style={styles.sliderHeader}>
              <Text style={styles.evaluationName}>
                {evaluation.evaluation}
              </Text>
              <Text style={styles.evaluationWeight}>
                ({evaluation.weight}%)
              </Text>
            </View>

            <View style={styles.sliderControls}>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={100}
                value={parseFloat(evaluation.grade) || 0}
                onValueChange={(value) => onUpdateScenarioGrade(index, value.toFixed(1))}
                minimumTrackTintColor="#3b82f6"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#3b82f6"
              />
              <TextInput
                style={styles.gradeInput}
                value={evaluation.grade || ""}
                onChangeText={(text) => {
                  const numericValue = parseFloat(text);
                  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 100) {
                    onUpdateScenarioGrade(index, text);
                  } else if (text === "") {
                    onUpdateScenarioGrade(index, "");
                  }
                }}
                keyboardType="numeric"
                placeholder="0"
              />
              <Text style={styles.percentSymbol}>%</Text>
            </View>
          </View>
        ))}
      </View>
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
  scenarioResultContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  scenarioResultTitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  scenarioResultGrade: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  scenarioResultPredicted: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: 'normal',
  },
  scenarioResultTrust: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  slidersContainer: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sliderRow: {
    marginBottom: 20,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  evaluationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  evaluationWeight: {
    fontSize: 14,
    color: '#64748b',
  },
  sliderControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: {
    flex: 1,
    height: 40,
    marginRight: 16,
  },
  gradeInput: {
    width: 60,
    height: 40,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    backgroundColor: '#fff',
  },
  percentSymbol: {
    fontSize: 16,
    color: '#64748b',
    marginLeft: 8,
  },
});