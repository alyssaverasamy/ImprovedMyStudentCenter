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

interface CartItem {
  sectionID: string;
  classID: string;
  courseCode: string;
  courseName: string;
  meetingTimes: MeetingTimes[];
}
interface MeetingTimes {
  day: string;
  start_time: string;
  end_time: string;
};

export default function SwapClassScreen() {
    // Get studentID from context
    const { studentID } = useUser();

    const isVisible = useIsFocused();

    // State to hold grouped class history data
    const [enrollmentData, setEnrollmentData] = useState<StudentEnrollment[]>([]);

    const [visibleCart, setVisibleCart] = useState(false);

    const [visibleConfirm, setVisibleConfirm] = useState(false);

    const [selectedClassDrop, setSelectedClassDrop] = useState<StudentEnrollment>();

    const [selectedClassAdd, setSelectedClassAdd] = useState<CartItem>();

    const [loading, setLoading] = useState(true);

    const [cart, setCart] = useState<CartItem[]>([]);

    const toggleCartOverlay = () => {
        setVisibleCart(!visibleCart);
    };
    const toggleConfirmOverlay = () => {
        setVisibleConfirm(!visibleConfirm);
    };
    

    const showAlert = () => {
        console.log("alert");
        Alert.alert('success', 'class swapped',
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
        getEnrollmentCart();
        }
        
        
    }, [isVisible]);

    // fetches sections in cart
  const getEnrollmentCart = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    try {
        setLoading(true);
      const response = await Axios.get(`${api}/student/${studentID}/cart`);

      console.log("Fetched enrollment Data:", response.data.data);
      const cartItems: CartItem[] = [];
      for (let item of response.data.data) {

        // fetches class times
        let times = await Axios.get(`${api}/course/times`, {
          params: {
            section_id: item.section_id,
            class_id: item.class_id
          }
        });

        cartItems.push({
          sectionID: item.section_id,
          classID: item.class_id,
          courseCode: item.section.class.course.id,
          courseName: item.section.class.course.name,
          meetingTimes: times.data.data
        })
      }
      setCart(cartItems);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching enrollment data:", error);
    }
  };


    const renderClassDropItem = ({
        item,
    }: {
        item: StudentEnrollment;
    }) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClassDrop(item);
                toggleCartOverlay();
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

    const renderEnrollmentCartItem = ({
        item,
    }: {
        item: CartItem;
    }) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClassAdd(item);
                toggleCartOverlay();
                toggleConfirmOverlay();
            }}>
                <View style={styles.classItem}>
                        <View style={styles.textContainer}>
                          <View style={styles.classContent}>
                            <Text style={styles.courseCode}>{item.courseCode || "N/A"}</Text>
                            <Text style={styles.lightText}>{item.sectionID || "N/A"} - {item.classID || "N/A"}</Text>
                          </View>
                          <Text style={styles.courseName}>{item.courseName || "N/A"}</Text>
                        </View>
                      </View>
            </TouchableOpacity>
        );
    };


    return (
        <SafeAreaView style={styles.container}>
            <CustomBackButton />
            { loading
                ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
                :
            <><Text style={styles.title}>Swap a Class</Text><FlatList data={enrollmentData}
                    renderItem={renderClassDropItem} /><Overlay style={styles.overlay} isVisible={visibleConfirm} onBackdropPress={toggleConfirmOverlay}>
                        <View>
                            <Text style={styles.overlayTitle}>drop {selectedClassDrop?.section.class.course.id} - {selectedClassDrop?.section.class.course.name} and enroll in {selectedClassAdd?.courseCode} - {selectedClassAdd?.courseName}?</Text>
                            <TouchableOpacity onPress={async () => {

                                const dropResponse = await Axios.delete(`${api}/student/${studentID}/enrollment`, {
                                    data: {
                                        section_id: selectedClassDrop?.section.id,
                                        class_id: selectedClassDrop?.section.class.id
                                    }
                                });

                                const enrollResponse = await Axios.post(`${api}/student/${studentID}/enrollment`,
                                    {
                                        section_id: selectedClassAdd?.sectionID,
                                        class_id: selectedClassAdd?.classID
                                    }
                                );

                                console.log("drop: ", dropResponse);
                                console.log("enroll: ", enrollResponse);
                                toggleConfirmOverlay();
                                showAlert();
                                //refreshes the list of enrollments
                                getCurrentEnrollments();
                            } } style={styles.overlayButtonConfirm}>
                                <Text style={styles.overlayButtonConfirmText}>swap classes</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => toggleConfirmOverlay()} style={styles.overlayButtonCancel}>
                                <Text style={styles.overlayButtonCancelText}>cancel</Text>
                            </TouchableOpacity>

                        </View>
                    </Overlay><Overlay style={styles.overlay} isVisible={visibleCart} onBackdropPress={toggleCartOverlay}>
                        <Text style={styles.overlayTitle}>please select a class to swap to from your enrollment cart:</Text>

                        <FlatList data={cart} renderItem={renderEnrollmentCartItem} />

                        <TouchableOpacity onPress={() => toggleCartOverlay()} style={styles.overlayButtonCancel}>
                            <Text style={styles.overlayButtonCancelText}>cancel</Text>
                        </TouchableOpacity>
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

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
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
spinner: {
        flex: 1,
        alignSelf: "center",
    },
    spinnerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems:'center'
    },
});
