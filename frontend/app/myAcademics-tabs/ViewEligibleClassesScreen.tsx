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
} from "react-native";
import { Overlay } from "react-native-elements"
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";



export default function ViewEligibleClassesScreen() {

    const { studentID } = useUser();

    const [visible, setVisible] = useState(false);
    const [selectedClass, setSelectedClass] = useState<EligibleClass>({courseName: "none", courseCode: "none", sections: []});

  const toggleOverlay = () => {
    setVisible(!visible);
  };

    interface EligibleSection {
        sectionID: string;
        classID: string;
        courseID: string;
        courseName: string;
        meeting_times: MeetingTimes[];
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

    const [classes, setClasses] = useState<EligibleClass[]>();

    const getEligibleClasses = async () => {
        const response = await Axios.get(`${api}/student/open`);
        const classes = response.data.data;
        console.log(classes);

        if (!Array.isArray(classes)) {
            console.error("Invalid data format for groupClassesByTerm:", classes);
            return [];
        }

        const eligibleClasses: EligibleClass[] = [];

        for (let item of classes) {
            let times = await Axios.get(`${api}/student/times`, {params: { 
                section_id: item.id, 
                class_id: item.class_id 
            }});

            let section = {
                sectionID: item.id,
                classID: item.class_id,
                courseID: item.class.course_id,
                courseName: item.class.course.name,
                meeting_times: times.data.data
            };

            console.log(times.data);

            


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
        setClasses(eligibleClasses);
    };

    useEffect(() => { getEligibleClasses();}, []);

    const renderClassItem = ({item}: 
        {item: EligibleClass}
    ) => {
        return (
            <TouchableOpacity onPress={() => {
                setSelectedClass(item);
                toggleOverlay();
                }}>
            <View style={styles.classItem}>
                {/* <View style={styles.classContent}>
                    <View style={styles.textContainer}> */}
                        <Text>
                            {item.courseCode} - {item.courseName}
                        </Text>
                    {/* </View>
                </View> */}
            </View>
            </TouchableOpacity>
        );
    };

    const renderTimeItem = ({ item }: { item: MeetingTimes }) => {
        console.log(item);
        return (
            <Text>{item.day} {item.start_time} - {item.end_time}</Text>
        )
    }

    const renderSectionItem = ({item}: {item: EligibleSection}) => {
        return (
            <TouchableOpacity>
                <View style={styles.classItem}>
                    <Text>
                        {item.sectionID} - {item.classID}
                        </Text>
                        <View>
                        <FlatList data={item.meeting_times} renderItem={renderTimeItem}></FlatList>
                        </View>
                    
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <SafeAreaView>
            <Text>Add To Cart</Text>
            <FlatList
                data={classes}
                renderItem={renderClassItem}>
            </FlatList>
            <Overlay isVisible={visible} onBackdropPress={toggleOverlay}>
                <FlatList data={selectedClass.sections} renderItem={renderSectionItem}></FlatList>
                    <Text>{selectedClass.courseCode}</Text>
                    <Text>{selectedClass.courseName}</Text>
                    {/* <Button title="bye" onPress={toggleOverlay}></Button> */}
                </Overlay>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({

    classItem: {
        margin: 15,
        borderWidth: 1,
        padding: 15,
        borderRadius: 5
    }

});
