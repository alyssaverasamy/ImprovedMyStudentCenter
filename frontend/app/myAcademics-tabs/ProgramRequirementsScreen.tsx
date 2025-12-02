import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  SafeAreaView,
  Pressable,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";
import { Overlay } from "react-native-elements";
import { List } from "react-native-paper";
import { colors } from "@/constants/Colors";


interface Eligible {
  status: string;
  course_id: string;
  course_name: string;
}

interface ProgramRequirement {
  desc: string;
  semester_code: number;
  requirement_type: string;
  num_required: number;
  num_taken: number;
  eligible_courses: Eligible[];
}



export default function ProgramPlanScreen() {
  // Get studentID from context
  const { studentID } = useUser();

  // State to hold grouped class history data
  const [programData, setProgramData] = useState<ProgramRequirement[]>([]);

  const [loading, setLoading] = useState(true);

  // Fetch class history data from the backend API
  const getProgramPlan = async () => {
    if (!studentID) {
      console.error("student ID is missing");
      return;
    }
    try {
      setLoading(true);
      const response = await Axios.get(`${api}/student/${studentID}/program-completion`);

      console.log("fetched program completion data:", response.data);
      const sorted = sortRequirements(response.data.data);
      setProgramData(sorted);
      setLoading(sorted == null);
    } catch (error) {
      console.error("error fetching program completion data:", error);
    }
  };

  const sortRequirements = (data: ProgramRequirement[]): ProgramRequirement[] => {
    return data
      .sort((a, b) => a.semester_code - b.semester_code);
  }

  useEffect(() => {
    getProgramPlan();
  }, []);


  const renderRequirementItem = ({
    item,
  }: {
    item: ProgramRequirement;
  }) => {

    return (
      <View style={styles.requirementItem}>
        {/* <Image style={styles.statusIcon} source={item.fulfilled ? require("../../assets/images/completed.png") : require("../../assets/images/in-progress.png")}></Image> */}
        <List.Accordion
          title={item.requirement_type}
          description={item.desc}
          style={styles.accordion}
          //left={props => <List.Icon {...props} color={item.fulfilled ? colors.sheridanBlue : colors.sheridanPink} icon={item.fulfilled ? "check" : "cards-diamond"} />}
          left={props => <Image style={styles.requirementStatusIcon} source={item.num_taken >= item.num_required ? require("../../assets/images/check_circle.png") : require("../../assets/images/diamond.png")}></Image>}
          titleNumberOfLines={3}
          descriptionNumberOfLines={5}
          titleStyle={styles.accordionTitle}
          descriptionStyle={styles.accordionDesc}
        >
          <FlatList data={item.eligible_courses} renderItem={renderClassItem} />
        </List.Accordion>
      </View>
    );
  };

  const renderClassItem = ({
    item,
  }: {
    item: Eligible;
  }) => {
    return (
      <View style={styles.classHistoryItem}>
        <Image
          style={styles.courseStatusIcon}
          source={
            item.status == "completed"
              ? require("../../assets/images/check_circle.png")
              : item.status == "in progress"
                ? require("../../assets/images/diamond.png")
                : require("../../assets/images/cancel.png")
          }
        />
        <View style={styles.textContainer}>
          <Text style={{color: colors.sheridanBlue, fontWeight: '700', fontSize: 14}}>{item.course_id}</Text>
          <Text style={{color: colors.sheridanNavy, fontWeight: '500', fontSize: 16}}>{item.course_name}</Text>
        </View>
      </View>
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />
      {loading ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
        :
        <View>
          <Text style={styles.title}>Program Requirements</Text>
          <FlatList data={programData} renderItem={renderRequirementItem} /></View>
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  spinner: {
    flex: 1,
    alignSelf: "center",
  },
  spinnerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  accordionTitle: {
    fontSize: 16,
    color: colors.sheridanNavy,
    fontWeight: '900',
  },
  accordion: {
    backgroundColor: colors.white,
  },
    accordionDesc: {
    fontSize: 14,
    color: colors.darkGrey,
    fontWeight: '600',
  },
  requirementItem: {
    marginBottom: 15,
    marginHorizontal: 15,
    padding: 20,
    borderRadius: 30,
    backgroundColor: "#fff",
    shadowColor: colors.sheridanNavy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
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
    flexDirection: "row",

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
  overlay: {
    width: '85%',
    padding: 40,
    borderRadius: 40,
    flexDirection: 'column',
    alignItems: 'center'
  },
  overlayTitle: {
    margin: 15
  },

  overlayButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    width: 150,
    borderRadius: 40,
    backgroundColor: '#f3f3f3',
    margin: 10,
  },
  overlayButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  overlayButtonConfirm: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    width: 150,
    borderRadius: 40,
    margin: 10,
    backgroundColor: '#85AAF5',
    color: '#fff',
  },
  overlayButtonCancel: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    width: 150,
    borderRadius: 40,
    margin: 10,
    borderColor: '#f32f2f',
    borderWidth: 2,
    backgroundColor: '#fff'
  },
  overlayButtonConfirmText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  overlayButtonCancelText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f32f2f',
  },
  requirementStatusIcon: {
    width: 32,
    height: 32,
    alignSelf: "center",
  },
  courseStatusIcon: {
    width: 20,
    height: 20,
    marginRight: 20,
    alignSelf: "center",
  }
});
