import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Pressable,
} from "react-native";
import Axios from "axios";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";
import { captureRef } from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";
import { shareAsync } from "expo-sharing";
import { colors } from "@/constants/Colors";
import { color } from "react-native-elements/dist/helpers";
import { useIsFocused } from "@react-navigation/core";

interface Schedule {
  day: string;
  start_time: string;
  end_time: string;
  course_id: string;
  course_name: string;
}

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const DAY_LABELS = ["M", "T", "W", "T", "F"];

const TIME_SLOTS = [
  "08:00","09:00","10:00","11:00",
  "12:00","13:00","14:00","15:00",
  "16:00","17:00","18:00","19:00","20:00"
];

const PASTEL_COLORS = [
  "#A5C9FF",
  "#FFD972",
  "#C6A8FF",
  "#9DE8C0",
  "#FF9BB2",
  "#D3D6DB",
];

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

const H_PADDING = 12;

// header area (back button, title, toggle)
const HEADER_HEIGHT = SCREEN_HEIGHT * 0.42;
// time slots panel width
const TIME_COL_WIDTH = SCREEN_WIDTH * 0.17;
// total width available to the grid (subtracting left & right padding + time column)
const GRID_WIDTH = SCREEN_WIDTH - H_PADDING * 2 - TIME_COL_WIDTH;
// width for each day column
const DAY_WIDTH = GRID_WIDTH / DAYS.length;
// calculate hour row height responsively
const ROW_HEIGHT = (SCREEN_HEIGHT - HEADER_HEIGHT - 60) / TIME_SLOTS.length;


export default function MySchedule() {
  const { studentID } = useUser();
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [view, setView] = useState("calendar");
  const isVisible = useIsFocused();
  const calendarRef = useRef(null);
  const listRef = useRef(null);
  const [selectedClass, setSelectedClass] = useState<Schedule | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const getSchedule = async () => {
    try {
      const response = await Axios.get(`${api}/student/${studentID}/schedule`);
      setSchedule(response.data.schedule.schedule || []);
    } catch (error) {
      console.error("Error fetching schedule", error);
    }
  };

  const exportCalendar = async () => {
    try {
      const uri = await captureRef(calendarRef, { format: "png", quality: 1 });
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (permission.granted) await MediaLibrary.saveToLibraryAsync(uri);
      await shareAsync(uri);
    } catch (err) {
      console.error("Failed to export calendar:", err);
    }
  };

  const exportList = async () => {
    try {
      const uri = await captureRef(listRef, { format: "png", quality: 1 });
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (permission.granted) await MediaLibrary.saveToLibraryAsync(uri);
      await shareAsync(uri);
    } catch (err) {
      console.error("Failed to export list:", err);
    }
  };

  const openClassModal = (classItem: Schedule) => {
  setSelectedClass(classItem);
  setModalVisible(true);
};

const closeModal = () => {
  setModalVisible(false);
  setSelectedClass(null);
};

  useEffect(() => {
    if (isVisible) {
      getSchedule();
    }
  }, [isVisible]);

  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />
      <Text style={styles.title}>Your Weekly Class Schedule</Text>

      <View style={styles.toggleContainer}>
        <Pressable
          onPress={() => setView("calendar")}
          style={[styles.toggleOption, view === "calendar" && styles.selected]}
        >
          <Text style={[view === "calendar" && styles.selectedText]}>Calendar View</Text>
        </Pressable>

        <Pressable
          onPress={() => setView("list")}
          style={[styles.toggleOption, view === "list" && styles.selected]}
        >
          <Text style={[view === "list" && styles.selectedText]}>List View</Text>
        </Pressable>
      </View>

      {view === "calendar" && (
        <View style={styles.calendarWrapper}>
          <View ref={calendarRef} collapsable={false} style={styles.calendarRoot}>

            <View style={styles.timeColumn}>
              <View style={{ height: 40 }} />
              {TIME_SLOTS.map((time, i) => (
                <View key={i} style={[styles.timeRow, { height: ROW_HEIGHT }]}>
                  <Text style={styles.timeText}>
                    {parseInt(time) % 12 || 12} {parseInt(time) < 12 ? "AM" : "PM"}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.gridContainer}>
              <View style={styles.dayHeaderRow}>
                {DAY_LABELS.map((label, i) => (
                  <View key={i} style={[styles.dayHeaderBox, { width: DAY_WIDTH - 5 }]}>
                    <Text style={styles.dayHeaderText}>{label}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.gridRow}>
                {DAYS.map((day, dayIndex) => (
                  <View key={dayIndex} style={[styles.dayColumn, { width: DAY_WIDTH }]}>
                    {TIME_SLOTS.map((_, i) => (
                      <View
                        key={i}
                        style={[styles.gridCell, { height: ROW_HEIGHT }]}
                      />
                    ))}

                    {schedule
                      .filter((c) => c.day === day)
                      .map((c, idx) => {
                        const startIndex = TIME_SLOTS.indexOf(c.start_time.slice(0, 5));
                        const endIndex = TIME_SLOTS.indexOf(c.end_time.slice(0, 5));
                        const height = (endIndex - startIndex) * ROW_HEIGHT;

                        return (
                          <Pressable
  key={idx}
  onPress={() => openClassModal(c)}
  style={[
    styles.classBlock,
    {
      top: startIndex * ROW_HEIGHT,
      height,
      backgroundColor:
        PASTEL_COLORS[(idx + dayIndex) % PASTEL_COLORS.length],
    },
  ]}
>
       
                            <Text style={styles.blockText}>{c.course_id}</Text>
                          </Pressable>
                        );
                      })}
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      )}

      {view === "list" && (
  <ScrollView ref={listRef} style={styles.listContainer}>
    {DAYS.map((day, index) => {
      const classes = schedule.filter((c) => c.day === day);

      return (
        <View key={index} style={{ marginBottom: 25 }}>
          <Text style={styles.daySectionTitle}>
            {day.charAt(0).toUpperCase() + day.slice(1)}
          </Text>

          {classes.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No classes scheduled</Text>
            </View>
          ) : (
            classes
              .sort((a, b) => a.start_time.localeCompare(b.start_time))
              .map((c, idx) => (
                <View key={idx} style={styles.listCard}>

                  <View style={styles.iconWrapper}>
                    <View
                      style={[
                        styles.statusIcon,
                        { backgroundColor: colors.sheridanNavyLight },
                      ]}
                    />
                  </View>

                  {/* Text Column */}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.courseCode}>{c.course_id}</Text>
                    <Text style={styles.courseTitle}>{c.course_name}</Text>
                    <Text style={styles.courseTimeList}>
                      {c.start_time} – {c.end_time}
                    </Text>
                  </View>
                </View>
              ))
          )}
        </View>
      );
    })}
  </ScrollView>
)}


      {modalVisible && selectedClass && (
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <Text style={styles.modalTitle}>{selectedClass.course_name}</Text>

      <Text style={styles.modalDetail}>Course Code: {selectedClass.course_id}</Text>
      <Text style={styles.modalDetail}>
        Time: {selectedClass.start_time} – {selectedClass.end_time}
      </Text>
      <Text style={styles.modalDetail}>
        Day: {selectedClass.day.charAt(0).toUpperCase() + selectedClass.day.slice(1)}
      </Text>

      <Pressable style={styles.modalCloseButton} onPress={closeModal}>
        <Text style={styles.modalCloseText}>Close</Text>
      </Pressable>
    </View>
  </View>
)}


      <View style={styles.exportContainer}>
        <Pressable onPress={view === "calendar" ? exportCalendar : exportList}>
          <Text style={styles.exportText}>
            Save {view === "calendar" ? "Calendar" : "List"} View as Image
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: colors.backgroundLightGrey,
  },
    title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  toggleOption: {
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  selected: {
    backgroundColor: colors.sheridanNavy,
  },
  selectedText: {
    color: "#fff",
    fontWeight: "600",
  },
  calendarWrapper: {
    height: SCREEN_HEIGHT - HEADER_HEIGHT,
    width: "100%",
    marginLeft: -25,
  },
  calendarRoot: {
  flexDirection: "row",
  width: "100%",
  paddingHorizontal: H_PADDING,
},

  timeColumn: {
    width: TIME_COL_WIDTH,
    alignItems: "flex-end",
    paddingRight: 6,
  },
  timeRow: {
    justifyContent: "center",
  },
  timeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#444",
  },
  gridContainer: {
    flexDirection: "column",
    flex: 1,
  },
  dayHeaderRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 8,
},

  dayHeaderBox: {
    height: 35,
    backgroundColor: "#003E7C",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  dayHeaderText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  gridRow: {
  flexDirection: "row",
  marginLeft: -6,  
},
  dayColumn: {
    borderLeftWidth: 1,
    borderLeftColor: "#ddd",
    position: "relative",
    
  },
  gridCell: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  classBlock: {
  position: "absolute",
  left: 2,          
  right: 2,         
  borderRadius: 14,
  paddingVertical: 6,
  paddingHorizontal: 6,
  justifyContent: "center",
},

  blockText: {
    fontSize: 10.5,
    textAlign: "center",
    fontWeight: "600",
    color: "#003060",
  },
  listContainer: {
    flex: 1,
    marginTop: 20,
  },
  dayHeaderList: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    marginLeft: 10,
  },
  listItem: {
    padding: 15,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  courseName: {
    fontSize: 16,
    fontWeight: "600",
  },
  courseInfo: {
    fontSize: 14,
    color: "#666",
    marginVertical: 3,
  },
  courseTime: {
    fontSize: 13,
    color: "#777",
  },
  noClassCard: {
    marginHorizontal: 10,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f1f1f1",
  },
  noClassText: {
    fontSize: 14,
    color: "#888",
  },
  exportContainer: {
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 15,
    alignItems: "center",
  },
  exportText: {
    fontSize: 16,
    fontWeight: "700",
  },
  modalOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0,0,0,0.35)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
},

modalCard: {
  width: "85%",
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 20,
  shadowColor: "#000",
  shadowOpacity: 0.2,
  shadowRadius: 10,
  elevation: 5,
},

modalTitle: {
  fontSize: 20,
  fontWeight: "700",
  marginBottom: 10,
  textAlign: "center",
},

modalDetail: {
  fontSize: 16,
  marginBottom: 6,
  textAlign: "center",
},

modalCloseButton: {
  marginTop: 15,
  backgroundColor: "#003E7C",
  paddingVertical: 10,
  borderRadius: 8,
},

modalCloseText: {
  color: "#fff",
  fontSize: 16,
  fontWeight: "600",
  textAlign: "center",
},

daySectionTitle: {
  fontSize: 22,
  fontWeight: "700",
  marginLeft: 12,
  marginBottom: 10,
  color: colors.sheridanNavy,
},

listCard: {
  flexDirection: "row",
  alignItems: "center",
  padding: 18,
  marginHorizontal: 10,
  marginBottom: 14,
  borderRadius: 22,
  backgroundColor: "#fff",
  shadowColor: "#000",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3,
},

iconWrapper: {
  marginRight: 14,
},

statusIcon: {
  width: 20,
  height: 20,
  borderRadius: 50,
  backgroundColor: colors.green,
},

courseCode: {
  fontSize: 14,
  fontWeight: "700",
  color: colors.sheridanBlue,
  marginBottom: 2,
},

courseTitle: {
  fontSize: 16,
  fontWeight: "700",
  color: colors.sheridanNavy,
  marginBottom: 4,
},

courseTimeList: {
  fontSize: 13,
  color: "#555",
},

gradeText: {
  fontSize: 18,
  fontWeight: "700",
  color: colors.sheridanBlueLight,
  marginLeft: 10,
},

emptyCard: {
  padding: 15,
  marginHorizontal: 10,
  backgroundColor: "#f1f1f1",
  borderRadius: 16,
  alignItems: "center",
},

emptyText: {
  fontSize: 14,
  color: "#888",
},


});
