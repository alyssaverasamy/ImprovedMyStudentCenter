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
} from "react-native";
import { Overlay } from "react-native-elements"
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";


export default function ViewEligibleClassesScreen() {

    // uses student from context
    const { studentID } = useUser();

    // for overlay
    const [visible, setVisible] = useState(false);
    const [selectedClass, setSelectedClass] = useState<EligibleClass>({ courseName: "none", courseCode: "none", sections: [] });

    const toggleOverlay = () => {
        setVisible(!visible);
    };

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
        section_id: string,
        class_id: string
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
                class_id: section.section.class.id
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

        // groups sections into their corresponding courses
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
                enrolled: isEnrolled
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

    // alert for adding section result
    const showAlert = () => {
        console.log("alert");
        Alert.alert('success', 'section added to cart',
            [{ text: "ok" }]
        )
    };

    // meeting time formatting

    // formats from database return string in format 'HH:MM:SS' to 'HH:MM AM/PM'
    const formatTime = (input: string) => {
        if (parseInt(input.substring(0, 2)) <= 11) {
            return `${input.substring(0, 5)}AM`;
        } else {
            return `${parseInt(input.substring(0, 2)) - 11}${input.substring(2, 5)}PM`
        }
    };

    const capitalize = (input: string) => {
        return input.charAt(0).toUpperCase() + input.slice(1);
    };

    // rendering components
    const renderClassItem = ({ item }: { item: EligibleClass }) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClass(item);
                toggleOverlay();
            }}>
                <View style={styles.classItem}>
                    {/* <View style={styles.classContent}>
                    <View style={styles.textContainer}> */}
                    <Text style={{ fontSize: 18 }}>
                        {item.courseCode}
                    </Text>
                    <Text>
                        {item.courseName}
                    </Text>
                    {/* </View>
                </View> */}
                </View>
            </TouchableOpacity>
        );
    };

    const renderTimeItem = ({ item }: { item: MeetingTimes }) => {

        // let start_am = parseInt(item.start_time.substring(0, 2)) <= 11;
        // let start_time, end_time;
        // if (start_am) {
        //     start_time = `${item.start_time.substring(0, 5)}AM`;
        // } else {
        //     start_time = `${parseInt(item.start_time.substring(0, 2)) - 11}${item.start_time.substring(2, 5)}PM`;
        // }
        // let end_am = parseInt(item.end_time.substring(0, 2)) <= 11;
        // if (end_am) {
        //     end_time = `${item.end_time.substring(0, 5)}AM`;
        // } else {
        //     end_time = `${parseInt(item.end_time.substring(0, 2)) - 11}${item.end_time.substring(2, 5)}PM`;
        // }
        // let day = capitalize(item.day);
        return (
            <Text style={{ fontWeight: 300 }}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
    }

    const renderSectionItem = ({ item }: { item: EligibleSection }) => {
        console.log("section: ", item);
        return (
            <View style={styles.sectionItem}>
                <View style={styles.sectionInfo}>
                    <Text style={{ fontWeight: 500 }}>
                        {item.sectionID} - {item.classID}
                    </Text>
                    <View>
                        <FlatList data={item.meeting_times} renderItem={renderTimeItem}></FlatList>
                    </View>
                </View>


                {item.in_cart || item.enrolled ?
                    <Text>{item.in_cart ? "in cart" : "enrolled"} </Text>

                    :
                    <TouchableOpacity style={styles.addButton} onPress={async () => {
                        const response = await Axios.post(`${api}/student/${studentID}/cart`, {
                            section_id: item.sectionID,
                            class_id: item.classID
                        });
                        showAlert();
                        item.in_cart = true;
                        //cart?.push({ section_id: item.sectionID, class_id: item.classID });
                        toggleOverlay();
                    }}>
                        <Text>add</Text>
                    </TouchableOpacity>
                }


            </View>
        )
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

    // show loading text if data not finished fetching yet
    if (loading)
        return (
            <SafeAreaView style={styles.container}>
                <Pressable
        style={styles.backButton}
        onPress={() => {
          router.back();
          console.log("Back button pressed");
        }}
      >
        <Text style={styles.chevron}>{"<"}</Text>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
                <Text style={{textAlign: 'center', fontSize: 30, padding: 30, fontWeight: '200'}}>loading</Text>
            </SafeAreaView>
        )

    return (
        <SafeAreaView style={styles.container}>
            <Pressable
        style={styles.backButton}
        onPress={() => {
          router.back();
          console.log("Back button pressed");
        }}
      >
        <Text style={styles.chevron}>{"<"}</Text>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
            <View style={styles.container}>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>Add To Cart</Text></View>
                <FlatList
                    data={classes}
                    renderItem={renderClassItem}>
                </FlatList>
                <Overlay style={styles.overlay} isVisible={visible} onBackdropPress={toggleOverlay}>
                    <View style={styles.overlayTitle}>
                        <Text style={styles.courseTitle}>{selectedClass.courseCode}</Text>
                        <Text style={styles.courseTitle}>{selectedClass.courseName}</Text>
                    </View>
                    <FlatList data={selectedClass.sections} renderItem={renderSectionItem}></FlatList>
                </Overlay>
            </View>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({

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
    overlay: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        margin: 30,
        height: 500
    },

    overlayTitle: {
        margin: 15
    },

    courseTitle: {
        fontSize: 20,
        fontWeight: '300',
        textAlign: 'center'
    },

    classItem: {
        margin: 5,
        padding: 30,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        flexDirection: 'column',
        alignItems: 'flex-start'
    },
    sectionItem: {
        margin: 5,
        padding: 20,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        flexDirection: 'row',
        justifyContent: 'space-between',
        flex: 1
    },
    sectionInfo: {
        flexDirection: 'column',
        alignItems: 'flex-start',
    },
    addButton: {
        margin: 5,
        padding: 10,
        borderRadius: 20,
        backgroundColor: '#f3f3f3'
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        margin: 15
    },
    title: {
        fontSize: 32,
        fontWeight: '300',
        textAlign: 'center'
    },
    container: {
        padding: 20,
        //marginTop: 50,
        backgroundColor: '#f3f3f3',
        //alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'center'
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
