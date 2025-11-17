import React, { useState } from "react";
import { Text, View, StyleSheet, Modal, Pressable } from "react-native";
import {
  VictoryChart,
  VictoryLine,
  VictoryAxis,
  VictoryArea,
  VictoryTheme,
  VictoryScatter
} from "victory-native";
import { GPATrackerGraphProps } from "../interfaces/GPATrackerGraphProps.interface";
import { TermGPA } from "../interfaces/TermGPA.interface";



export default function GPATrackerGraph({
  gpaData = [],
  extrapolatedData = [],
}: GPATrackerGraphProps) {
  const [selectedPoint, setSelectedPoint] = useState<TermGPA | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  console.log("GPATrackerGraph - gpaData:", gpaData.length, "extrapolatedData:", extrapolatedData.length);

  // Handle point click (only for actual historical data)
  const handlePointClick = (data: any) => {
    const termId = data.datum.x;
    // Only allow clicking on actual historical data, not projected points
    const termData = gpaData.find(term => term.term_id === termId);
    if (termData) {
      setSelectedPoint(termData);
      setModalVisible(true);
    }
  };

  // Prepare data for plotting (back to original working approach)
  const actualData = gpaData.map((term: TermGPA) => ({
    x: term.term_id,
    y: term.cumulative_gpa,
    type: 'actual'
  }));

  const projectedData = extrapolatedData.map((term: TermGPA) => ({
    x: term.term_id,
    y: term.cumulative_gpa,
    type: 'projected'
  }));

  const combinedData = [...actualData, ...projectedData];

  // Calculate dynamic Y-axis domain based on actual data range
  const allYValues = combinedData.map(d => d.y);
  const minGPA = Math.min(...allYValues);
  const maxGPA = Math.max(...allYValues);
  const padding = 0.3; // Add padding above and below
  const yMin = Math.max(0, minGPA - padding); // Don't go below 0
  const yMax = Math.min(4, maxGPA + padding); // Don't go above 4

  console.log("Chart data breakdown:");
  console.log("- actualData:", actualData);
  console.log("- projectedData:", projectedData);
  console.log("- combinedData:", combinedData);
  console.log("- Y domain:", [yMin, yMax]);

  if (projectedData.length > 0) {
    console.log("✅ Should render projected line and points");
    console.log("- Connection data:", [actualData[actualData.length - 1], ...projectedData]);
  } else {
    console.log("❌ No projected data to render");
  }

  return (
    <View style={styles.container}>
      {combinedData.length > 0 ? (
        <VictoryChart
          theme={VictoryTheme.material}
          height={350}
          padding={{ left: 60, top: 40, right: 20, bottom: 100 }}
          domain={{ y: [yMin, yMax] }}
        >
          {/* Shaded green zone above 2.5 GPA */}
          <VictoryArea
            style={{
              data: { fill: "#22c55e", opacity: 0.2 },
            }}
            data={combinedData.map((term) => ({
              x: term.x,
              y0: 2.5, // Lower bound
              y: 4,    // Upper bound
            }))}
          />

          {/* Shaded red zone below 2.5 GPA */}
          <VictoryArea
            style={{
              data: { fill: "#ef4444", opacity: 0.2 },
            }}
            data={combinedData.map((term) => ({
              x: term.x,
              y0: 0,    // Lower bound
              y: 2.5,  // Upper bound
            }))}
          />

          {/* X-Axis */}
          <VictoryAxis
            style={{
              tickLabels: {
                fontSize: 10,
                angle: -45,
                padding: 15,
                fill: "#374151",
              },
              grid: { stroke: "#e5e7eb", strokeWidth: 1 },
            }}
          />

          {/* Y-Axis */}
          <VictoryAxis
            dependentAxis
            domain={[yMin, yMax]}
            style={{
              tickLabels: { fontSize: 12, fill: "#374151" },
              grid: { stroke: "#e5e7eb", strokeWidth: 1 },
            }}
          />

          {/* Dashed line at GPA = 2.5 */}
          <VictoryLine
            data={[
              { x: combinedData[0]?.x, y: 2.5 },
              { x: combinedData[combinedData.length - 1]?.x, y: 2.5 },
            ]}
            style={{
              data: { stroke: "#6b7280", strokeWidth: 2, strokeDasharray: "4,4" },
            }}
          />

          {/* Actual GPA line (solid, drawn first) */}
          <VictoryLine
            data={actualData}
            style={{
              data: { stroke: "#3b82f6", strokeWidth: 3 },
            }}
          />

          {/* Projected section - dashed line overlay (drawn on top) */}
          {projectedData.length > 0 && (
            <VictoryLine
              data={[actualData[actualData.length - 1], ...projectedData]}
              style={{
                data: { stroke: "#3b82f6", strokeWidth: 3, strokeDasharray: "8,4" },
              }}
            />
          )}

          {/* All GPA points (drawn last, on top of everything) */}
          <VictoryScatter
            data={combinedData}
            size={7}
            style={{
              data: { fill: "#3b82f6", stroke: "#ffffff", strokeWidth: 2, cursor: "pointer" },
            }}
            events={[{
              target: "data",
              eventHandlers: {
                onPress: (evt, data) => {
                  handlePointClick(data);
                  return [];
                }
              }
            }]}
          />
        </VictoryChart>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No GPA data available</Text>
          <Text style={styles.emptySubtext}>Complete some courses to see your GPA trend</Text>
        </View>
      )}

      {/* Legend */}
      {projectedData.length > 0 && (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: "#3b82f6" }]} />
            <Text style={styles.legendText}>Historical Performance</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: "#8b5cf6", opacity: 0.8 }]} />
            <Text style={styles.legendText}>Goal Projection</Text>
          </View>
        </View>
      )}

      {/* Detail Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedPoint?.term_id}
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {selectedPoint && (
              <View style={styles.modalBody}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Term GPA:</Text>
                  <Text style={styles.statValue}>{selectedPoint.term_gpa.toFixed(2)}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Cumulative GPA:</Text>
                  <Text style={styles.statValue}>{selectedPoint.cumulative_gpa.toFixed(2)}</Text>
                </View>
                {projectedData.some(p => p.x === selectedPoint.term_id) ? (
                  <View style={styles.projectedBadge}>
                    <Text style={styles.projectedText}>Projected Goal</Text>
                  </View>
                ) : (
                  <View style={styles.actualBadge}>
                    <Text style={styles.actualText}>Historical Performance</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
    marginBottom: 20,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 20,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendLine: {
    width: 20,
    height: 3,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    margin: 20,
    minWidth: 280,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1f2937",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: "#6b7280",
    fontWeight: "bold",
  },
  modalBody: {
    gap: 12,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 16,
    color: "#4b5563",
    fontWeight: "500",
  },
  statValue: {
    fontSize: 16,
    color: "#1f2937",
    fontWeight: "bold",
  },
  projectedBadge: {
    backgroundColor: "#f3e8ff",
    borderRadius: 6,
    padding: 8,
    marginTop: 8,
    alignItems: "center",
  },
  projectedText: {
    fontSize: 12,
    color: "#7c3aed",
    fontWeight: "600",
  },
  actualBadge: {
    backgroundColor: "#eff6ff",
    borderRadius: 6,
    padding: 8,
    marginTop: 8,
    alignItems: "center",
  },
  actualText: {
    fontSize: 12,
    color: "#2563eb",
    fontWeight: "600",
  },
});
