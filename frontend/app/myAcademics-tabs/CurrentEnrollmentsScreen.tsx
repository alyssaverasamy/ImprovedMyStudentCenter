import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  SafeAreaView,
  Pressable,
  Image,
  TouchableOpacity,
  FlatList,
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { ClassTimes, StudentEnrollment } from "@/interfaces/StudentEnrollment.interface";
import { useIsFocused } from "@react-navigation/native";
import CustomBackButton from "@/components/CustomBackButton";
import { colors } from "@/constants/Colors";

interface Enrollment {
    times: ClassTimes[];
    section: {
        id: string,
        class: {
            id: string,
            term: {
                id: string,
                start_date: string,
                end_date: string
            }
            course: {
                id: string,
                name: string,
            }

        }
    };
    //term: Term;
}

export default function CurrentEnrollmentsScreen() {
   // Get studentID from context
  const { studentID } = useUser();

  const isVisible = useIsFocused();

  // State to hold grouped class history data
  const [sections, setSections] = useState<Enrollment[]>([]);

  const getCurrentEnrollments = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    try {
      const response = await Axios.get(`${api}/student/${studentID}/enrollment`);

      console.log("Fetched enrollment Data:", response.data.data);
      const sectionItems: Enrollment[] = [];
      for (let item of response.data.data) {

        // fetches class times
        let times = await Axios.get(`${api}/course/times?section_id=${item.section.id}&class_id=${item.section.class.id}`);

        sectionItems.push({
          section: item.section,
          times: times.data.data
        })
      }
      setSections(sectionItems);
    } catch (error) {
      console.error("Error fetching enrollment data:", error);
    }
  };

function capitalizeFirstLetter(val: string) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}


  useEffect(() => {
    if (isVisible) {
getCurrentEnrollments();
    }
    
  }, [isVisible]);

  const renderTimeItem = ({
    item,
  }: {item: ClassTimes;}) => {
return <Text style={styles.lightText}>{capitalizeFirstLetter(item.day)} {item.start_time.substring(0, 5)} - {item.end_time.substring(0, 5)}</Text>
  };

  
  const renderClassItem = ({
    item,
  }: {
    item: Enrollment;
  }) => {
  
    return (
      <View style={styles.classHistoryItem}>
          <View style={styles.textContainer}>
            <View style={styles.classContent}>
            <Text style={styles.courseCode}>{item.section.class.course.id || "N/A"}</Text>
            <Text style={styles.lightText}>{item.section.id || "N/A"} - {item.section.class.id|| "N/A"}</Text>
            </View>
            <Text style={styles.courseName}>{item.section.class.course.name || "N/A"}</Text>
            <FlatList data={item.times} renderItem={renderTimeItem}/>
          </View>
      </View>
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />

      <Text style={styles.title}>Current Enrollments</Text>
      <FlatList
        data={sections}
        renderItem={renderClassItem}
      />
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 100,
    backgroundColor: '#fff',
    margin: 20,
    elevation: 1
  },
  buttonText: {
    fontSize: 20,
    lineHeight: 21,
    fontWeight: '300',
    letterSpacing: 0.25,
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
    margin: 0,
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
    marginLeft: 15,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  termHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 0,
    marginBottom: 10,
    marginHorizontal: 15,
    backgroundColor: "#f9f9f9",
  },
  classHistoryItem: {
    marginBottom: 15,
    marginHorizontal: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 30,
    backgroundColor: "#fff",
  },
  classContent: {
    flexDirection: "row",
    justifyContent: "space-between", 
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
    marginRight: 10,
  },
  statusImage: {
    width: 24,
    height: 24,
  },
  courseName: {
    fontSize: 16,
    marginTop: 5,
  },
  courseCode: {
    fontSize: 14,
  },
  lightText: {
    color: '#666'
  }
});
