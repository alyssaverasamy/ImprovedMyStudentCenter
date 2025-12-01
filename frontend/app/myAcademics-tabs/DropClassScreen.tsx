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
    Modal,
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
        Alert.alert('Success', 'Your class has been dropped.',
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

    const dropClass = async () => {
        const response = await Axios.delete(`${api}/student/${studentID}/enrollment`, {
            data: {
                section_id: selectedClass?.section.id,
                class_id: selectedClass?.section.class.id
            }
        });
        getCurrentEnrollments();
        showAlert();
        toggleOverlay();
    }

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
            <CustomBackButton />
            {loading
                ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
                :
                <><Text style={styles.title}>Drop a Class</Text>
                    {enrollmentData.length > 0
                        ?
                        <><FlatList data={enrollmentData}
                            renderItem={renderClassItem} />
                            <Modal visible={visible} animationType="slide" transparent={true}>
                                <View style={{ backgroundColor: colors.sheridanNavyLight50, flex: 1, justifyContent: 'center' }}>
                                    <View style={styles.modalContainer}>
                                        <View style={styles.overlay}>
                                            <Text style={styles.overlayText}>Are you sure you want to drop this class?</Text>
                                            <View style={styles.sectionItemConfirm}>
                                                <View style={styles.sectionInfo}>
                                                    <View style={styles.courseIDContainer}>
                                                        <Text style={{ fontWeight: 400, fontSize: 16 }}>{selectedClass?.section.class.course.id}</Text>
                                                        <Text style={{ paddingLeft: 10, fontWeight: 400, color: colors.darkGrey }}> {selectedClass?.section.id} - {selectedClass?.section.class.id}</Text>
                                                    </View>
                                                    <Text style={{ fontWeight: 500, fontSize: 16 }}>
                                                        {selectedClass?.section.class.course.name}
                                                    </Text>
                                                </View>
                                            </View>
                                            <TouchableOpacity onPress={dropClass} style={[styles.overlayButton, { backgroundColor: colors.alertRed, marginBottom: 10 }]}><Text style={[styles.overlayButtonText, { color: colors.white }]}>Drop</Text></TouchableOpacity>
                                            <TouchableOpacity onPress={toggleOverlay} style={[styles.overlayButton, { borderColor: colors.sheridanBlue, borderWidth: 2, backgroundColor: colors.white }]}><Text style={[styles.overlayButtonText, { color: colors.sheridanBlue }]}>Cancel</Text></TouchableOpacity>
                                        </View></View></View>
                            </Modal></>
                        : <Text style={styles.noClasses}>No current classes found.</Text>}
                </>
            }
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    sectionInfo: {
        flexDirection: 'column',
        alignItems: 'flex-start',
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
    courseIDContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    sectionItemConfirm: {
        marginVertical: 20,
        marginHorizontal: 10,
        flexDirection: "row",
        alignItems: "center",
    },
    overlay: {
        width: '85%',
        padding: 40,
        borderRadius: 40,
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    spinner: {
        flex: 1,
        alignSelf: "center",
    },
    spinnerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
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
    overlayButton: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        width: 150,
        borderRadius: 40,
        backgroundColor: '#f3f3f3',
    },
    overlayButtonText: {
        fontSize: 18,
        fontWeight: '600',
    },
    overlayText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.sheridanNavy,
    },
    noClasses: {
        textAlign: "center",
        fontSize: 16,
        color: "#999",
        marginTop: 50,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
  },
});
