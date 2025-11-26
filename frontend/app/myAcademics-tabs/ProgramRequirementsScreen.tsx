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
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "../../components/CustomBackButton";
import { Overlay } from "react-native-elements";


interface Eligible {
  status: string;
  course_id: string;
}

interface ProgramRequirement {
  semester_code: number;
  requirement_type: string;
  fulfilled: boolean;
  num_required: number;
  num_taken: number;
  eligible_courses: Eligible[];
}

export default function ProgramPlanScreen() {
   // Get studentID from context
  const { studentID } = useUser();

  // State to hold grouped class history data
  const [programData, setProgramData] = useState<ProgramRequirement[]>([]);

  const [selected, setSelected] = useState<ProgramRequirement>();

  const [visible, setVisible] = useState(false);
  
  const toggleOverlay = () => {
    setVisible(!visible);
  };

// Fetch class history data from the backend API
const getProgramPlan = async () => {
  if (!studentID) {
    console.error("student ID is missing");
    return;
  }
  try {
    const response = await Axios.get(`${api}/student/${studentID}/program-completion`);

    console.log("fetched program completion data:", response.data);
    const sorted = sortRequirements(response.data.data);
    setProgramData(sorted);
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
      <TouchableOpacity onPress={() => {
                      setSelected(item);
                      toggleOverlay();
                  }}>
        <View style={styles.classHistoryItem}>
          <Text>
            {item.requirement_type} - {item.fulfilled ? "complete" : "incomplete"}
          </Text>
        </View>
        </TouchableOpacity>
    );
};

  const renderClassItem = ({
    item,
}: {
    item: Eligible;
}) => {

    return (
        <View style={styles.classHistoryItem}>
          <Text>
            {item.course_id} - {item.status}
          </Text>
        </View>
    );
};



  return (
    <SafeAreaView style={styles.container}>
      <CustomBackButton />
      <Text style={styles.title}>Program Requirements</Text>
      <FlatList data={programData} renderItem={renderRequirementItem}/>
      <Overlay style={styles.overlay} isVisible={visible} onBackdropPress={toggleOverlay}>
        <FlatList data={selected?.eligible_courses} renderItem={renderClassItem}/>
      </Overlay>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
    margin: 0,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 8,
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
    borderRadius: 5,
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
});
