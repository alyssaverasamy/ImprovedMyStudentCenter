import React from "react";
import { Text, View, StyleSheet } from "react-native";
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
  // Prepare data for plotting
  const combinedData = [
    ...gpaData.map((term: TermGPA) => ({
      x: term.term_id,
      y: term.cumulative_gpa,
    })),
    ...extrapolatedData.map((term: TermGPA) => ({
      x: term.term_id,
      y: term.cumulative_gpa,
    })),
  ];

  return (
    <View style={styles.container}>
      {combinedData.length > 0 ? (

        <VictoryChart
          theme={VictoryTheme.material}
          animate={{ duration: 500, easing: "linear" }}
        >
          {/* Shaded green zone above 2.5 GPA */}
          <VictoryArea
            style={{
              data: { fill: "green", opacity: 0.3 },
            }}
            data={gpaData.map((term: TermGPA) => ({
              x: term.term_id,
              y0: 2.5, // Lower bound
              y: 4,    // Upper bound
            }))}
          />

          {/* Shaded red zone below 2.5 GPA */}
          <VictoryArea
            style={{
              data: { fill: "red", opacity: 0.3 },
            }}
            data={gpaData.map((term: TermGPA) => ({
              x: term.term_id,
              y0: 0,    // Lower bound
              y: 2.5,  // Upper bound
            }))}
          />

          {/* X-Axis */}
          <VictoryAxis
            style={{
              tickLabels: { fontSize: 10, angle: -45, padding: 15 },
              grid: {
                stroke: "#ffd9d9", // Darker grid color
                strokeDasharray: "4,4",
              },
            }}
          />

          {/* Y-Axis */}
          <VictoryAxis
            dependentAxis
            domain={[0, 4]}
            tickValues={[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]}
            style={{
              tickLabels: { fontSize: 10 },
              grid: {
                stroke: "#ffd9d9", // Darker grid color
                strokeDasharray: "4,4",
              },
            }}
          />

          {/* GPA line */}
          <VictoryLine
            data={combinedData}
            style={{
              data: { stroke: "blue", strokeWidth: 2 },
            }}
          />

          {/* Dots at each GPA point */}
          <VictoryScatter
            data={combinedData}
            size={5} // Size of the dots
            style={{
              data: { fill: "blue" }, // Color of the dots
            }}
          />
          {/* Dashed line at GPA = 2.5 */}
          <VictoryLine
            data={[
              { x: gpaData[0]?.term_id, y: 2.5 },
              { x: gpaData[gpaData.length - 1]?.term_id, y: 2.5 },
            ]}
            style={{
              data: { stroke: "gray", strokeWidth: 3, strokeDasharray: "4,4" },
            }}
          />
        </VictoryChart>
      ) : (
        <Text>No GPA data available</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
});
