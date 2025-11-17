import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ComprehensiveDropAnalysis {
  decision: string;
  confidence: number;
  factors: {
    gpaImpact: {
      impact: string;
      termChange: number;
      cumulativeChange: number;
    };
    courseOffering: {
      impact: string;
      nextOffering: string;
      isOncePerYear: boolean;
    };
    prerequisiteChain: {
      impact: string;
      blockedCourses: number;
    };
  };
  pros: string[];
  cons: string[];
}

interface DropAnalysisCardProps {
  comprehensiveAnalysis: ComprehensiveDropAnalysis;
}

export default function DropAnalysisCard({ comprehensiveAnalysis }: DropAnalysisCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.decisionContainer}>
        <Text style={[
          styles.decisionText,
          { color: comprehensiveAnalysis.decision === 'DROP' ? '#ef4444' : '#22c55e' }
        ]}>
          Recommendation: {comprehensiveAnalysis.decision}
        </Text>
        <Text style={styles.confidenceText}>
          Confidence: {comprehensiveAnalysis.confidence.toFixed(0)}%
        </Text>
      </View>

      <View style={styles.factorsContainer}>
        <Text style={styles.factorsTitle}>Analysis Factors</Text>

        <View style={styles.factorItem}>
          <View style={styles.factorHeader}>
            <Text style={styles.factorName}>GPA Impact</Text>
            <Text style={[
              styles.factorImpact,
              { color: comprehensiveAnalysis.factors.gpaImpact.impact === 'POSITIVE' ? '#22c55e' :
                      comprehensiveAnalysis.factors.gpaImpact.impact === 'NEGATIVE' ? '#ef4444' : '#64748b' }
            ]}>
              {comprehensiveAnalysis.factors.gpaImpact.impact}
            </Text>
          </View>
          <Text style={styles.factorDetail}>
            Term: {comprehensiveAnalysis.factors.gpaImpact.termChange >= 0 ? '+' : ''}{comprehensiveAnalysis.factors.gpaImpact.termChange.toFixed(2)}
            {', '}Cumulative: {comprehensiveAnalysis.factors.gpaImpact.cumulativeChange >= 0 ? '+' : ''}{comprehensiveAnalysis.factors.gpaImpact.cumulativeChange.toFixed(2)}
          </Text>
        </View>

        <View style={styles.factorItem}>
          <View style={styles.factorHeader}>
            <Text style={styles.factorName}>Course Availability</Text>
            <Text style={[
              styles.factorImpact,
              { color: comprehensiveAnalysis.factors.courseOffering.impact === 'POSITIVE' ? '#22c55e' :
                      comprehensiveAnalysis.factors.courseOffering.impact === 'NEGATIVE' ? '#ef4444' : '#64748b' }
            ]}>
              {comprehensiveAnalysis.factors.courseOffering.impact}
            </Text>
          </View>
          <Text style={styles.factorDetail}>
            Next offered: {comprehensiveAnalysis.factors.courseOffering.nextOffering}
            {comprehensiveAnalysis.factors.courseOffering.isOncePerYear && ' (Once/year)'}
          </Text>
        </View>

        <View style={styles.factorItem}>
          <View style={styles.factorHeader}>
            <Text style={styles.factorName}>Prerequisites</Text>
            <Text style={[
              styles.factorImpact,
              { color: comprehensiveAnalysis.factors.prerequisiteChain.impact === 'POSITIVE' ? '#22c55e' :
                      comprehensiveAnalysis.factors.prerequisiteChain.impact === 'NEGATIVE' ? '#ef4444' : '#64748b' }
            ]}>
              {comprehensiveAnalysis.factors.prerequisiteChain.impact}
            </Text>
          </View>
          <Text style={styles.factorDetail}>
            Blocked courses: {comprehensiveAnalysis.factors.prerequisiteChain.blockedCourses}
          </Text>
        </View>
      </View>

      <View style={styles.prosConsContainer}>
        <View style={styles.prosSection}>
          <Text style={styles.prosTitle}>Pros</Text>
          {comprehensiveAnalysis.pros.map((pro, index) => (
            <Text key={index} style={styles.proText}>• {pro}</Text>
          ))}
        </View>

        <View style={styles.consSection}>
          <Text style={styles.consTitle}>Cons</Text>
          {comprehensiveAnalysis.cons.map((con, index) => (
            <Text key={index} style={styles.conText}>• {con}</Text>
          ))}
        </View>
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
  decisionContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  decisionText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '600',
  },
  factorsContainer: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  factorsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
    textAlign: 'center',
  },
  factorItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  factorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  factorImpact: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#f1f5f9',
  },
  factorDetail: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 18,
  },
  prosConsContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  prosSection: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  consSection: {
    flex: 1,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  prosTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 12,
  },
  consTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#991b1b',
    marginBottom: 12,
  },
  proText: {
    fontSize: 14,
    color: '#166534',
    marginBottom: 6,
    lineHeight: 18,
  },
  conText: {
    fontSize: 14,
    color: '#991b1b',
    marginBottom: 6,
    lineHeight: 18,
  },
});