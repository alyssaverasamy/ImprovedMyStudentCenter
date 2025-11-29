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
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";
import { captureRef } from "react-native-view-shot";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import { colors } from "@/constants/Colors";


interface Schedule {
  day: string;
  start_time: string;
  end_time: string;
  course_id: string;
  course_name: string;
}
// Time slots and days for calendar view
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
];

export default function MySchedule() {
  const { studentID } = useUser();
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [view, setView] = useState("calendar");
  const calendarRef = useRef(null);
  const listRef = useRef(null);

  const getSchedule = async () => {
    try {
      const response = await Axios.get(`${api}/student/${studentID}/schedule`);
      const scheduleData = response.data.schedule.schedule;

      if (Array.isArray(scheduleData)) {
        setSchedule(scheduleData);
      } else {
        console.error("Invalid schedule format", scheduleData);
      }
    } catch (error) {
      console.error("Error fetching schedule", error);
    }
  };

  const exportCalendarToImage = async () => {
  try {
    const uri = await captureRef(calendarRef, {
      format: "png",
      quality: 1,
    });

    const permission = await MediaLibrary.requestPermissionsAsync();
    if (permission.granted) {
      await MediaLibrary.saveToLibraryAsync(uri);
    }

    // ✅ This shows the same iOS share sheet you saw in your screenshot
    await shareAsync(uri);
  } catch (err) {
    console.error("Failed to export calendar image:", err);
  }
};


const exportListViewAsImage = async () => {
  try {
    const uri = await captureRef(listRef, {
      format: "png",
      quality: 1,
    });

    const permission = await MediaLibrary.requestPermissionsAsync();
    if (permission.granted) {
      await MediaLibrary.saveToLibraryAsync(uri);
    }

    await shareAsync(uri);
  } catch (err) {
    console.error("Failed to export list image:", err);
  }
};

const formatTime = (time: string) => {
  const [hour, minute] = time.split(":");
  const hourNum = parseInt(hour, 10);
  const ampm = hourNum >= 12 ? "PM" : "AM";
  const hourFormatted = ((hourNum + 11) % 12 + 1); // Convert to 12-hour
  return `${hourFormatted}:${minute} ${ampm}`;
};


  useEffect(() => {
    getSchedule();
  }, [studentID]);

  const renderScheduleBlocks = () => {
    return schedule.map((item, index) => {
      const dayIndex = DAYS.indexOf(item.day);
      const startTimeIndex = TIME_SLOTS.indexOf(item.start_time.slice(0, 5));
      const endTimeIndex = TIME_SLOTS.indexOf(item.end_time.slice(0, 5));
      const duration = endTimeIndex - startTimeIndex;

      if (dayIndex !== -1 && startTimeIndex !== -1 && endTimeIndex !== -1) {
        return (
          <View
            key={index}
            style={[
              styles.scheduleBlock,
              {
                top: dayIndex * 80 + 50,
                left: startTimeIndex * 70 + 120,
                width: duration * 70,
              },
            ]}
          >
            <Text style={styles.blockText}>{item.course_name}</Text>
            <Text style={styles.blockText}>{item.course_id}</Text>
            <Text style={styles.blockText}>{item.start_time} - {item.end_time}</Text>
          </View>
        );
      }
      return null;
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />

      <Text style={styles.title}>mySchedule</Text>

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
  <ScrollView horizontal style={styles.calendarContainer} contentContainerStyle={{ flexGrow: 1 }}>
    <View ref={calendarRef} collapsable={false}>
     <View style={styles.calendarGrid}>
  {/* Render day labels */}
  {DAYS.map((day, index) => (
    <View
      key={index}
      style={[styles.dayRow, { top: index * 80 + 50 }]}
    >
      <Text style={styles.dayLabel}>
        {day.charAt(0).toUpperCase() + day.slice(1)}
      </Text>
    </View>
  ))}

  {/* Render vertical time lines */}
  {TIME_SLOTS.map((_, index) => (
    <View
      key={`line-${index}`}
      style={{
        position: "absolute",
        left: index * 70 + 120,
        top: 0,
        bottom: 0,
        width: 1,
        backgroundColor: "#e0e0e0",
        zIndex: 1,
      }}
    />
  ))}

  {/* Renders vertical lines for clarity */}
  {TIME_SLOTS.map((time, index) => (
    <View
      key={index}
      style={[styles.timeColumn, { left: index * 70 + 120, zIndex: 2 }]}
    >
      <Text style={styles.timeLabel}>{time}</Text>
    </View>
  ))}

  {/* Render class blocks */}
  {renderScheduleBlocks()}
</View>

    </View>
  </ScrollView>
)}


{view === "list" && (
  <ScrollView style={styles.listContainer} contentContainerStyle={{ flexGrow: 1 }}>
    <View collapsable={false} ref={listRef}>
      {DAYS.map((day, index) => {
        const classesForDay = schedule
          .filter((item) => item.day.toLowerCase() === day)
          .sort((a, b) => a.start_time.localeCompare(b.start_time));

        return (
          <View key={index} style={{ marginBottom: 20 }}>
            <Text style={styles.dayHeader}>
              {day.charAt(0).toUpperCase() + day.slice(1)}
            </Text>

            {classesForDay.length === 0 ? (
              <View style={styles.noClassCard}>
                <Text style={styles.noClassText}>No classes scheduled</Text>
              </View>
            ) : (
              classesForDay.map((item, idx) => (
                <View key={idx} style={styles.listItem}>
                  <Text style={styles.courseName}>{item.course_name}</Text>
                  <Text style={styles.courseInfo}>{item.course_id}</Text>
                  <Text style={styles.courseTime}>
                    Time: {formatTime(item.start_time)} – {formatTime(item.end_time)}
                  </Text>
                </View>
              ))
            )}
          </View>
        );
      })}
    </View>
  </ScrollView>
)}






 <View style={styles.exportContainer}>
  <Pressable onPress={view === "list" ? exportListViewAsImage : exportCalendarToImage}>
    <Text style={styles.exportText}>
      Save {view === "list" ? "List" : "Calendar"} View as Image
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
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  chevron: {
    fontSize: 20,
    color: "#007AFF",
    marginRight: 5,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  toggleOption: {
    fontSize: 16,
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  selected: {
    backgroundColor: "#007AFF",
  },
  selectedText: {
    color: "#fff",
  },
  calendarContainer: {
    position: "relative",
    height: Dimensions.get("window").height * 0.7,
  },
  calendarGrid: {
  position: "relative",
  width: TIME_SLOTS.length * 70 + 150, 
  height: DAYS.length * 90 + 50,
  paddingBottom: 20,
},

timeLabel: {
  fontSize: 12,
  textAlign: "center",
  color: "#444",
},

timeColumn: {
  position: "absolute",
  width: 70,
  justifyContent: "center",
  top: 0,
},

  dayRow: {
    position: "absolute",
    left: 0,
    flexDirection: "row",
    alignItems: "center",
    height: 80,
  },
  dayLabel: {
  fontSize: 16,
  fontWeight: "bold",
  color: "#fff",
  backgroundColor: "#6C5CE7",
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderRadius: 12,
  overflow: "hidden",
  minWidth: 100,
  textAlign: "center",
  marginLeft: 10,
  elevation: 2,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.2,
  shadowRadius: 1.41,
  flexShrink: 0, // ⬅️ prevents text from wrapping
},
scheduleBlock: {
  position: "absolute",
  height: 60,
  borderRadius: 10,
  backgroundColor: "#1e90ff",
  justifyContent: "center",
  alignItems: "center",
  padding: 6,
  borderLeftWidth: 4,
  borderLeftColor: "#004a99", // deeper blue
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.25,
  shadowRadius: 3.84,
  zIndex: 3,
},
blockText: {
  color: "#fff",
  fontSize: 11,
  textAlign: "center",
},

  listContainer: {
    flex: 1,
    marginTop: 20,
  },
  listItem: {
    marginBottom: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  courseName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  courseInfo: {
    fontSize: 14,
    color: "#555",
    marginVertical: 5,
  },
  exportContainer: {
    marginTop: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  exportText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  exportSubText: {
    fontSize: 14,
    color: "#777",
  },
  courseDetails: {
    flex: 1,
  },
  courseTime: {
    fontSize: 12,
    color: "#777",
    fontStyle: "italic",
  },
  rightArrowContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 10,
  },
  arrow: {
    fontSize: 20,
    color: "#007AFF", // Arrow color to match theme
  },
  dayHeader: {
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 5,
  marginLeft: 5,
},

noClassCard: {
  backgroundColor: "#f0f0f0",
  padding: 10,
  borderRadius: 8,
  marginHorizontal: 5,
},

noClassText: {
  fontSize: 14,
  color: "#888",
},

});
