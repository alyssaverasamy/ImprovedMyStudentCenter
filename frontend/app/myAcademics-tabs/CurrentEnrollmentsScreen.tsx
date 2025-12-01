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
  ActivityIndicator,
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

  const [loading, setLoading] = useState(true);

  const getCurrentEnrollments = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    try {
      setLoading(true);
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
      setLoading(false);
    } catch (error) {
      console.error("Error fetching enrollment data:", error);
    }
  };

  function capitalizeFirstLetter(val: string) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
  }

  const formatTime = (input: string) => {
    if (parseInt(input.substring(0, 2)) < 12) {
      return `${input.substring(0, 5)}AM`;
    } else if (parseInt(input.substring(0, 2)) == 12){
      return `${input.substring(0, 5)}PM`;
    } else {
      return `${parseInt(input.substring(0, 2)) - 12}${input.substring(2, 5)}PM`
    }
  };

  useEffect(() => {
    if (isVisible) {
      getCurrentEnrollments();
    }

  }, [isVisible]);

  const renderTimeItem = ({
    item,
  }: { item: ClassTimes; }) => {
    return <Text style={styles.timeText}>{capitalizeFirstLetter(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
  };


  const renderClassItem = ({
    item,
  }: {
    item: Enrollment;
  }) => {

    return (
      <View>
      <View style={styles.classItem}>
        <View style={styles.textContainer}>
          <View style={styles.classContent}>
            <Text style={styles.courseCode}>{item.section.class.course.id || "N/A"}</Text>
            <Text style={styles.lightText}>{item.section.id || "N/A"} - {item.section.class.id || "N/A"}</Text>
          </View>
          <Text style={styles.courseName}>{item.section.class.course.name || "N/A"}</Text>
          <FlatList data={item.times} renderItem={renderTimeItem} />
        </View>
        </View>

      { sections[sections.length-1] != item ? <View style={styles.accentLine}/> : null}
      </View>
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton/>
      { loading
                ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
                :
      <><Text style={styles.title}>Current Enrollments</Text>
      { sections.length > 0 
      ?
      <View style={styles.classContainer}><FlatList
          data={sections}
          renderItem={renderClassItem}/></View>
      : <Text style={styles.noClasses}>No current classes found.</Text>
      }
          </>

      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
    accentLine: {
    width: '90%',
    height: 2,
    backgroundColor: colors.sheridanBlueLight,
    borderRadius: 2,
    alignSelf: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
  },

  classContainer: {
    marginBottom: 15,
    marginHorizontal: 10,
    padding: 20,
    borderRadius: 30,
    backgroundColor: "#fff",
    //flexDirection: "row",
    //alignItems: "center",
    shadowColor: colors.sheridanNavy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    flexGrow: 0,
  },
    classItem: {
    marginVertical: 15,
    marginHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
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
    courseName: {
    fontSize: 18, 
    fontWeight: '600', 
    color: colors.sheridanNavy
  },
  courseCode: {
    fontSize: 16, 
    fontWeight: '500', 
    color: colors.sheridanBlue,
  },

      timeText: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.darkGrey,
  },

  lightText: {
    color: '#666'
  },
      spinner: {
        flex: 1,
        alignSelf: "center",
    },
    spinnerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems:'center'
    },
    noClasses: {
        textAlign: "center",
        fontSize: 16,
        color: "#999",
        marginTop: 50,
    },
});
