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
    Button,
    Alert,
    Modal,
} from "react-native";
import { Overlay } from "react-native-elements"
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import CustomBackButton from "@/components/CustomBackButton";
import { ActivityIndicator } from "react-native";
import { colors } from "@/constants/Colors";
import FontAwesome from "react-native-vector-icons/FontAwesome";

export default function ViewEligibleClassesScreen() {

    // uses student from context
    const { studentID } = useUser();

    // for overlay
    const [visible, setVisible] = useState(false);
    const [selectedClass, setSelectedClass] = useState<EligibleClass>({ courseName: "none", courseCode: "none", sections: [] });

    const toggleOverlay = () => {
        setVisible(!visible);
    };

    const [overlayLoading, setOverlayLoading] = useState(false);

    // shows loading while waiting for data fetching
    const [loading, setLoading] = useState(true);

    // list of open classes for enrollment
    const [classes, setClasses] = useState<EligibleClass[]>();

    interface EligibleSection {
        sectionID: string;
        classID: string;
        courseID: string;
        courseName: string;
        meeting_times: MeetingTimes[];
        in_cart: boolean;
        enrolled: boolean;
        conflict: ConflictSection | null;
    };

    interface MeetingTimes {
        day: string;
        start_time: string;
        end_time: string;
    };

    interface EligibleClass {
        courseName: string;
        courseCode: string;
        sections: EligibleSection[];
    }

    interface Section {
        section_id: string;
        class_id: string;
        course_id: string;
        course_name: string;
    }

    interface ConflictSection {
        section_id: string;
        class_id: string;
        course_id: string;
        course_name: string;
        times: MeetingTimes[];
    }



    // data fetching

    // fetches existing enrollment cart
    const getCart = async () => {
        const response = await Axios.get(`${api}/student/${studentID}/cart`);
        return response.data.data;
    };

    // fetches currently enrolled classes
    const getEnrolled = async () => {
        const response = await Axios.get(`${api}/student/${studentID}/enrollment`);
        const enrolledClasses = [];

        for (let section of response.data.data) {
            enrolledClasses.push({
                section_id: section.section.id,
                class_id: section.section.class.id,
                course_name: section.section.class.course.id,
                course_id: section.section.class.course.name
            })
        }
        return enrolledClasses;
    };

    // fetches sections open for enrollment
    const getEligibleClasses = async (cart: Section[], enrolled: Section[]) => {

        // fetches section data
        const response = await Axios.get(`${api}/course/open`);
        const classes = response.data.data;

        if (!Array.isArray(classes)) {
            console.error("Invalid data format for getEligibleClasses:", classes);
            return [];
        }

        const eligibleClasses: EligibleClass[] = [];

        for (let item of classes) {
            // fetches class times
            let times = await Axios.get(`${api}/course/times`, {
                params: {
                    section_id: item.id,
                    class_id: item.class_id
                }
            });

            // see if student is already enrolled or section already in cart
            let inCart = cart!.some(e => e.class_id == item.class_id && e.section_id == item.id) ?? false;
            let isEnrolled = enrolled!.some(e => e.class_id == item.class_id && e.section_id == item.id) ?? false;

            let section = {
                sectionID: item.id,
                classID: item.class_id,
                courseID: item.class.course_id,
                courseName: item.class.course.name,
                meeting_times: times.data.data,
                in_cart: inCart,
                enrolled: isEnrolled,
                conflict: null
            };

            let index = eligibleClasses.findIndex(e => e.courseCode == item.class.course_id);
            if (index == -1) {
                eligibleClasses.push(
                    {
                        courseName: item.class.course.name,
                        courseCode: item.class.course_id,
                        sections: [section]
                    }
                );
            } else {
                eligibleClasses[index].sections.push(section);
            }
        }
        console.log("eligibleClasses: ", eligibleClasses);
        return eligibleClasses;
    };

    const showFailedAlert = (section: EligibleSection) => {
        console.log(alert);
        Alert.alert('Error', `Could not add ${section.courseID} ${section.courseName} - ${section.sectionID} - ${section.classID} to enrollment cart.`,
            [
                { text: "ok" },
            ]
        )
    }

    const showConflictAlert = (section: EligibleSection) => {
        console.log("alert");
        Alert.alert('course conflict', 'Are you sure you want to add this course to your cart? It conflicts with one of your enrolled classes',
            [
                { text: "yes", onPress: async () => addToCart(section) },
                { text: "no" }
            ]
        )
    }

    const addToCart = async (section: EligibleSection) => {
        const response = await Axios.post(`${api}/student/${studentID}/cart`, {
            section_id: section.sectionID,
            class_id: section.classID
        });
        if (response.data.data) {
            toggleOverlay();
            router.back();
        } else {
            showFailedAlert(section);
        }
    }


    // meeting time formatting

    // formats from database return string in format 'HH:MM:SS' to 'HH:MM AM/PM'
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

    const setSelectedClassWithConflictCheck = async (selectedClass: EligibleClass) => {
        let sections = [];
        for (let section of selectedClass.sections) {
            let response = await Axios.get(`${api}/student/${studentID}/conflict?section_id=${section.sectionID}&class_id=${section.classID}`);
            if (response.data.data && response.data.data.conflict) {
                sections.push({
                    sectionID: section.sectionID,
                    classID: section.classID,
                    courseID: section.courseID,
                    courseName: section.courseName,
                    meeting_times: section.meeting_times,
                    in_cart: section.in_cart,
                    enrolled: section.enrolled,
                    conflict: response.data.data.conflict_section
                })
            } else {
                sections.push(section);
            }
        }
        setSelectedClass({
            courseName: selectedClass.courseName,
            courseCode: selectedClass.courseCode,
            sections: sections
        });
        setOverlayLoading(false);
    }

    // rendering components
    const renderClassItem = ({ item }: { item: EligibleClass }) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClassWithConflictCheck(item);
                setOverlayLoading(true);
                toggleOverlay();
            }}>
                <View style={styles.classItem}>
                    {/* <View style={styles.classContent}>
                    <View style={styles.textContainer}> */}
                    <Text style={{ fontSize: 16, fontWeight: '500', color: colors.sheridanBlue }}>
                        {item.courseCode}
                    </Text>
                    <Text style={{ fontSize: 18, fontWeight: '600', color: colors.sheridanNavy }}>
                        {item.courseName}
                    </Text>
                    {/* </View>
                </View> */}
                </View>
            </TouchableOpacity>

        );
    };

    const renderTimeItem = ({ item }: { item: MeetingTimes }) => {
        return (
            <Text style={styles.timeText}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }

    const renderConflictTimeItem = ({ item }: { item: MeetingTimes }) => {
        return (
            <Text style={[styles.timeText, { color: colors.alertRed }]}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }


    const renderSectionItem = ({ item }: { item: EligibleSection }) => {
        console.log("section: ", item);
        if (item.conflict != null && !item.enrolled && !item.in_cart) {
            return (
                <View style={styles.conflictSectionContainer}>
                    <View style={styles.conflictSectionItem}>
                        <View style={styles.sectionInfo}>
                            <Text style={styles.sectionText}>
                                {item.sectionID} - {item.classID}
                            </Text>
                            <View>
                                <FlatList data={item.meeting_times} renderItem={renderTimeItem}></FlatList>
                            </View>

                        </View>


                        {item.in_cart || item.enrolled
                            ? <Text>{item.in_cart ? "in cart" : "enrolled"} </Text>
                            :
                            <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.alertRed }]} onPress={async () => {
                                showConflictAlert(item);
                                toggleOverlay();
                            }}>
                                <FontAwesome name="cart-plus" size={20} style={styles.cartIcon} />
                            </TouchableOpacity>
                        }
                    </View>

                    <View style={styles.conflictSeparator} />
                    <View style={styles.conflictSectionItem}>
                        <FontAwesome name="exclamation-circle" size={20} style={{ color: colors.alertRed, marginRight: 20 }} />
                        <View style={[styles.sectionInfo, { flex: 2 }]}>
                            <Text style={[styles.sectionText, { color: colors.alertRed }]}>
                                time conflict!
                            </Text>
                            <Text style={{ color: colors.alertRed }}>
                                {item.conflict.course_id} - {item.conflict.course_name}
                            </Text>
                            <View>
                                <FlatList data={item.conflict.times} renderItem={renderConflictTimeItem}></FlatList>
                            </View>
                        </View>
                    </View>
                </View>
            )

        } else {
            return (
                <View style={styles.sectionItem}>
                    <View style={styles.sectionInfo}>
                        <Text style={styles.sectionText}>
                            {item.sectionID} - {item.classID}
                        </Text>
                        <View>
                            <FlatList data={item.meeting_times} renderItem={renderTimeItem}></FlatList>
                        </View>
                    </View>


                    {item.in_cart || item.enrolled
                        ? <Text>{item.in_cart ? "in cart" : "enrolled"} </Text>
                        :
                        <TouchableOpacity style={styles.addButton} onPress={async () => {
                            addToCart(item);
                            item.in_cart = true;
                            //cart?.push({ section_id: item.sectionID, class_id: item.classID });
                            toggleOverlay();
                        }}>
                            <FontAwesome name="cart-plus" size={20} style={styles.cartIcon} />
                        </TouchableOpacity>
                    }


                </View>
            )
        }
    }

    // fetch data on page load or change
    useEffect(() => {

        const fetchData = async () => {
            try {
                setLoading(true);
                const cartData = await getCart();
                const enrolledData = await getEnrolled();
                const eligible = await getEligibleClasses(cartData, enrolledData);

                setClasses(eligible);
                setLoading(eligible == null);
            } catch (error) {
                console.log(error);
            }
        }

        fetchData();
        console.log(classes);

    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <CustomBackButton />
            {loading
                ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
                :
                <View style={styles.container}>
                    <Text style={styles.title}>Class Search</Text>
                    <FlatList
                        data={classes}
                        renderItem={renderClassItem}>
                    </FlatList>
                    <Overlay isVisible={visible} fullScreen={true} onBackdropPress={toggleOverlay}>
                        {overlayLoading
                            ? <View style={styles.container}><View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner}/></View></View>
                            : <View style={styles.overlay}>
                                <TouchableOpacity style={styles.backButton} onPress={toggleOverlay}>
                                    <FontAwesome name="arrow-left" size={10} color={'#fff'} style={{ marginRight: 5 }}/><Text style={styles.backText}>Class Search</Text>
                                </TouchableOpacity>
                                <View style={styles.overlayTitleContainer}>
                                    <Text style={styles.courseTitle}>{selectedClass.courseCode}</Text>
                                    <Text style={styles.courseCode}>{selectedClass.courseName}</Text>
                                </View><FlatList data={selectedClass.sections} renderItem={renderSectionItem}/>
                            </View>}</Overlay>
                </View>
            }
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    conflictSectionContainer: {
        margin: 5,
        padding: 20,
        borderRadius: 30,
        backgroundColor: colors.white,
        flexDirection: 'column',
        alignItems: 'center',
        flex: 1,
        shadowColor: colors.sheridanNavy,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    conflictSectionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1,
        width: "100%",
    },
    conflictSeparator: {
        width: "80%",
        height: 2,
        backgroundColor: colors.alertRed, // Pacific Blue accent line
        borderRadius: 2,
        marginVertical: 5
    },
    sectionText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.sheridanNavy
    },
    cancelButtonText: {
        fontSize: 20,
        lineHeight: 21,
        fontWeight: '500',
        letterSpacing: 0.25,
        color: colors.sheridanBlue,
    },
    timeText: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.darkGrey,
    },
    cancelButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        paddingHorizontal: 40,
        borderRadius: 100,
        backgroundColor: colors.white,
        margin: 20,
        elevation: 1,
        borderWidth: 2,
        borderColor: colors.sheridanBlue,
    },
    cartIcon: {
        color: colors.white,
    },
    conflict: {
        color: colors.darkRed,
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
    overlay: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.backgroundLightGrey,
    },

    overlayTitleContainer: {
        margin: 15
    },

    courseTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        color: colors.sheridanBlue,
    },
    courseCode: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        color: colors.sheridanNavy
    },

    classItem: {
        marginHorizontal: 10,
        marginVertical: 5,
        paddingHorizontal: 30,
        paddingVertical: 20,
        borderRadius: 30,
        backgroundColor: colors.white,
        flexDirection: 'column',
        alignItems: 'flex-start',
        shadowColor: colors.sheridanNavy,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    sectionItem: {
        width: '90%',
        margin: 5,
        padding: 20,
        borderRadius: 30,
        backgroundColor: colors.white,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        alignSelf: 'center',
        flex: 1,
        shadowColor: colors.sheridanNavy,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    sectionInfo: {
        flexDirection: 'column',
        alignItems: 'flex-start',
    },
    addButton: {
        margin: 5,
        padding: 10,
        borderRadius: 40,
        backgroundColor: colors.sheridanNavyLight,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        margin: 15,
        color: colors.sheridanNavy,
    },
    container: {
        flex: 1,
        backgroundColor: colors.backgroundLightGrey,
    },
    card: {
        width: 220,
        padding: 16,
        borderRadius: 42,
        marginHorizontal: 8,
        elevation: 5,
        flexDirection: 'row', // Align icon and text horizontally
        alignItems: 'center', // Center items vertically
    },
    cardTextContainer: {
        flex: 1, // Allow text container to take up remaining space
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
    },
    cardDescription: {
        fontSize: 14,
        color: '#333333',
        marginTop: 4,
    },

});
