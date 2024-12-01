import React from "react";
import { Text,View, StyleSheet } from "react-native";
import {
  VictoryChart,
  VictoryLine,
  VictoryAxis,
  VictoryArea,
  VictoryTheme,
} from "victory-native";
import { GPATrackerGraphProps } from "../interfaces/GPATrackerGraphProps.interface";
import { TermGPA } from "../interfaces/TermGPA.interface";



export default function GPATrackerGraph({ gpaData = [] }: GPATrackerGraphProps) {
  // Prepare data for plotting
  const chartData = gpaData?.map((term: TermGPA) => ({
    x: term.term_id,
    y: term.cumulative_gpa,
  })) || [];

  return (
    <View style={styles.container}>
      {chartData.length > 0 ? (
      
      <VictoryChart
        theme={VictoryTheme.material}
        animate={{ duration: 500, easing: "linear" }}
      >
        {/* Shaded green zone above 2.5 GPA */}
        <VictoryArea
          style={{
            data: { fill: "lightgreen", opacity: 0.3 },
          }}
          data={gpaData.map((term: TermGPA) => ({
            x: term.term_id,
            y: 4,
          }))}
        />
        <VictoryArea
          style={{
            data: { fill: "lightgreen", opacity: 0.3 },
          }}
          data={gpaData.map((term: TermGPA) => ({
            x: term.term_id,
            y: 2.5,
          }))}
        />

        {/* Shaded red zone below 2.5 GPA */}
        <VictoryArea
          style={{
            data: { fill: "lightcoral", opacity: 0.3 },
          }}
          data={gpaData.map((term: TermGPA) => ({
            x: term.term_id,
            y: 2.5,
          }))}
        />

        {/* Dashed line at GPA = 2.5 */}
        <VictoryLine
          data={[
            { x: gpaData[0]?.term_id, y: 2.5 },
            { x: gpaData[gpaData.length - 1]?.term_id, y: 2.5 },
          ]}
          style={{
            data: { stroke: "gray", strokeWidth: 1, strokeDasharray: "4,4" },
          }}
        />

        {/* GPA line */}
        <VictoryLine
          data={chartData}
          style={{
            data: { stroke: "blue", strokeWidth: 2 },
          }}
        />

        {/* X-Axis */}
        <VictoryAxis
          style={{
            tickLabels: { fontSize: 10, angle: -45, padding: 15 },
          }}
        />

        {/* Y-Axis */}
        <VictoryAxis
          dependentAxis
          domain={[0, 4]}
          tickValues={[0, 1, 2, 2.5, 3, 4]}
          style={{
            tickLabels: { fontSize: 10 },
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
