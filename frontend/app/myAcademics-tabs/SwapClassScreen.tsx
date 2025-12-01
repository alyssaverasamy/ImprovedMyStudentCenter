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
import { Overlay } from "react-native-elements";
import { useIsFocused } from "@react-navigation/native";
import CustomBackButton from "@/components/CustomBackButton";
import { colors } from "@/constants/Colors";
import FontAwesome from "react-native-vector-icons/FontAwesome";

interface Enrollment {
    times: MeetingTimes[];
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
    const [enrollmentData, setEnrollmentData] = useState<Enrollment[]>([]);

    const [visibleCart, setVisibleCart] = useState(false);

    const [visibleConfirm, setVisibleConfirm] = useState(false);

    const [selectedClassDrop, setSelectedClassDrop] = useState<Enrollment>();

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
        Alert.alert('Success', 'Your classes have been swapped.',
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
            setEnrollmentData(sectionItems);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching enrollment data:", error);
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

    const checkValidCart = () => {
        if (cart.length > 0) {
            toggleCartOverlay();
        } else {
            Alert.alert('Empty Cart', 'Your enrollment cart is empty! To swap classes, ensure you have an eligible class in your cart to swap to.', [{ text: "ok" }]);
        }
    }

    const formatTime = (input: string) => {
        if (parseInt(input.substring(0, 2)) < 12) {
            return `${input.substring(0, 5)}AM`;
        } else if (parseInt(input.substring(0, 2)) == 12) {
            return `${input.substring(0, 5)}PM`;
        } else {
            return `${parseInt(input.substring(0, 2)) - 12}${input.substring(2, 5)}PM`
        }
    };

    const capitalize = (input: string) => {
        return input.charAt(0).toUpperCase() + input.slice(1);
    };

    const renderTimeItem = ({ item }: { item: MeetingTimes }) => {
        return (
            <Text style={styles.timeText}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }

    const renderDropTimeItem = ({ item }: { item: MeetingTimes }) => {
        return (
            <Text style={[styles.timeText, { color: colors.alertRed }]}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }

    const renderAddTimeItem = ({ item }: { item: MeetingTimes }) => {
        return (
            <Text style={[styles.timeText, { color: colors.sheridanNavy }]}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }

    const renderClassDropItem = ({
        item,
    }: {
        item: Enrollment;
    }) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClassDrop(item);
                checkValidCart();
            }}>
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
                        <FlatList data={item.meetingTimes} renderItem={renderTimeItem} />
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
                <><Text style={styles.title}>Swap a Class</Text>
                    {enrollmentData.length > 0
                        ?
                        <><FlatList data={enrollmentData}
                            renderItem={renderClassDropItem} /><Modal visible={visibleConfirm} animationType="slide" transparent={true}>
                                <View style={{ backgroundColor: colors.sheridanNavyLight50, flex: 1, justifyContent: 'center' }}>
                                    <View style={styles.modalContainer}>
                                        <View style={styles.overlay}>
                                            <Text style={styles.overlayTitle}>Would you like to swap these classes?</Text>
                                            <View style={[styles.classItemDrop, { marginBottom: 0 }]}>
                                                <View style={styles.textContainer}>
                                                    <View style={styles.classContent}>
                                                        <Text style={[styles.courseCode, { color: colors.alertRed }]}>{selectedClassDrop?.section.class.course.id || "N/A"}</Text>
                                                        <Text style={[styles.lightText, { color: colors.alertRed }]}>{selectedClassDrop?.section.id || "N/A"} - {selectedClassDrop?.section.class.id || "N/A"}</Text>
                                                    </View>
                                                    <Text style={[styles.courseName, { color: colors.alertRed }]}>{selectedClassDrop?.section.class.course.name || "N/A"}</Text>
                                                    <FlatList data={selectedClassDrop?.times} renderItem={renderDropTimeItem} />
                                                </View>
                                            </View>
                                            <FontAwesome name="arrow-down" size={20} style={{ alignSelf: 'center', marginVertical: 20, color: colors.sheridanNavy }}></FontAwesome>
                                            <View style={[styles.classItemDrop, { borderColor: colors.sheridanNavy }]}>
                                                <View style={styles.textContainer}>
                                                    <View style={styles.classContent}>
                                                        <Text style={[styles.courseCode, { color: colors.sheridanNavy }]}>{selectedClassAdd?.courseCode || "N/A"}</Text>
                                                        <Text style={[styles.lightText, { color: colors.sheridanNavy }]}>{selectedClassAdd?.sectionID || "N/A"} - {selectedClassAdd?.classID || "N/A"}</Text>
                                                    </View>
                                                    <Text style={[styles.courseName, { color: colors.sheridanNavy }]}>{selectedClassAdd?.courseName || "N/A"}</Text>
                                                    <FlatList data={selectedClassAdd?.meetingTimes} renderItem={renderAddTimeItem} />
                                                </View>
                                            </View>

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
                                                getEnrollmentCart();
                                            }} style={[styles.overlayButton, { backgroundColor: colors.sheridanBlue, marginBottom: 10, marginTop: 40 }]}>
                                                <Text style={styles.overlayButtonConfirmText}>Swap</Text></TouchableOpacity>
                                            <TouchableOpacity onPress={() => toggleConfirmOverlay()} style={[styles.overlayButton, { borderColor: colors.alertRed, borderWidth: 2, backgroundColor: colors.white, marginBottom: 40 }]}>
                                                <Text style={styles.overlayButtonCancelText}>Cancel</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </Modal><Modal visible={visibleCart} animationType="slide" transparent={true}>
                                <View style={{ backgroundColor: colors.sheridanNavyLight50, flex: 1, justifyContent: 'center' }}>
                                    <View style={styles.modalContainer}>
                                        <View style={styles.overlay}>
                                            <Text style={styles.overlayTitle}>Please select a class to swap to from your enrollment cart:</Text>
                                            <FlatList data={cart} renderItem={renderEnrollmentCartItem} style={{ flexGrow: 0 }} />
                                            <TouchableOpacity onPress={() => toggleCartOverlay()} style={[styles.overlayButton, { borderColor: colors.alertRed, borderWidth: 2, backgroundColor: colors.white, marginVertical: 20 }]}>
                                                <Text style={styles.overlayButtonCancelText}>Cancel</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </Modal></>
                        : <Text style={styles.noClasses}>You are not currently enrolled in any classes.</Text>
                    }
                </>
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
    cartOverlay: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    overlay: {
        flexDirection: 'column',
        width: '85%',
        alignSelf: 'center',
        borderRadius: 40,
        backgroundColor: colors.white,

    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },

    overlayTitleContainer: {
        margin: 15
    },

    overlayButton: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        width: 150,
        borderRadius: 40,
        backgroundColor: colors.white,
        alignSelf: 'center',
    },
    overlayButtonText: {
        fontSize: 18,
        fontWeight: '600',
    },
    overlayText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.sheridanNavy,
        margin: 15,
    },
    overlayTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: colors.sheridanNavy,
        margin: 30,
        textAlign: 'center',
    },


    overlayButtonConfirmText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.white
    },
    overlayButtonCancelText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.alertRed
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

    classItemDrop: {
        marginBottom: 15,
        marginHorizontal: 10,
        padding: 20,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: colors.alertRed,
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems: "center",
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
    timeText: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.darkGrey,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        backgroundColor: '#0B335E',
        alignSelf: 'flex-start',
        marginLeft: 10,
        marginTop: 5,
        //marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    backText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    noClasses: {
        textAlign: "center",
        fontSize: 16,
        color: "#999",
        marginTop: 50,
    },

});
