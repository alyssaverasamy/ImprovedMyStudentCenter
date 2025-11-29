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
    Alert,
    ActivityIndicator,
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { StudentEnrollment } from "@/interfaces/StudentEnrollment.interface";
import { Overlay } from "react-native-elements";
import { useIsFocused } from "@react-navigation/native";
import CustomBackButton from "@/components/CustomBackButton";
import { colors } from "@/constants/Colors";

export default function DropClassScreen() {
    // Get studentID from context
    const { studentID } = useUser();

    const isVisible = useIsFocused();

    // State to hold grouped class history data
    const [enrollmentData, setEnrollmentData] = useState<StudentEnrollment[]>([]);

    const [visible, setVisible] = useState(false);

    const [selectedClass, setSelectedClass] = useState<StudentEnrollment>();

    const [loading, setLoading] = useState(true);

    const toggleOverlay = () => {
        setVisible(!visible);
    };

    const showAlert = () => {
        console.log("alert");
        Alert.alert('success', 'class dropped',
            [{ text: "ok" }]
        );

    };

    // Fetch class history data from the backend API
    const getCurrentEnrollments = async () => {
        if (!studentID) {
            console.error("Student ID is missing");
            return;
        }
        try {
            setLoading(true);
            const response = await Axios.get(`${api}/student/${studentID}/enrollment`, {
                params: { student_id: studentID }, // Pass student_id as a query parameter
            });

            console.log("fetched enrollment data:", response.data.data);

            setEnrollmentData(response.data.data);
            setLoading(false);
        } catch (error) {
            console.error("error fetching enrollment data:", error);
        }
    };

    useEffect(() => {
        if (isVisible) {
        getCurrentEnrollments();
        }
    }, [isVisible]);


    const renderClassItem = ({
        item,
    }: {
        item: StudentEnrollment;
    }) => {
        return (
            <TouchableOpacity onPress={() => {
                            setSelectedClass(item);
                            toggleOverlay();
                        }}>
                            <View style={styles.classItem}>
                                    <View style={styles.textContainer}>
                                      <View style={styles.classContent}>
                                        <Text style={styles.courseCode}>{item.section.class.course.id || "N/A"}</Text>
                                        <Text style={styles.lightText}>{item.section.id || "N/A"} - {item.section.class.id || "N/A"}</Text>
                                      </View>
                                      <Text style={styles.courseName}>{item.section.class.course.name || "N/A"}</Text>
                                    </View>
                                  </View>
                        </TouchableOpacity>
        );
    };


    return (
        <SafeAreaView style={styles.container}>
            <CustomBackButton/>
{ loading
                ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
                :
            <><Text style={styles.title}>Drop a Class</Text><FlatList data={enrollmentData}
                    renderItem={renderClassItem} /><Overlay style={styles.overlay} isVisible={visible} onBackdropPress={toggleOverlay}>
                        <View style={styles.overlayTitle}>
                            <Text>drop {selectedClass?.section.class.course.id} - {selectedClass?.section.class.course.name}?</Text>
                            <TouchableOpacity onPress={async () => {
                                const response = await Axios.delete(`${api}/student/${studentID}/enrollment`, {
                                    data: {
                                        section_id: selectedClass?.section.id,
                                        class_id: selectedClass?.section.class.id
                                    }
                                });
                                showAlert();
                                toggleOverlay();
                            } } style={styles.overlayButtonConfirm}>
                                <Text style={styles.overlayButtonConfirmText}>drop class</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => toggleOverlay()} style={styles.overlayButtonCancel}>
                                <Text style={styles.overlayButtonCancelText}>cancel</Text>
                            </TouchableOpacity>

                        </View>
                    </Overlay></>
}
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
        backgroundColor: colors.backgroundLightGrey,
    },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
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
      overlayButtonConfirm: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    width: 150,
    borderRadius: 40,
    backgroundColor: '#85AAF5',
    margin: 10,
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
    backgroundColor: '#fff',

  },
  overlayButtonConfirmText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',

  },
  overlayButtonCancelText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f32f2f' ,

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
  lightText: {
    color: '#666'
  },
  
    classItem: {
      marginBottom: 15,
      marginHorizontal: 10,
      padding: 20,
      borderRadius: 30,
      backgroundColor: "#fff",
      flexDirection: "row",
      alignItems: "center",
      shadowColor: colors.sheridanNavy,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 5,
    },
});
