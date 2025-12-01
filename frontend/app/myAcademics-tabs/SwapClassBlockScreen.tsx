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
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { Overlay } from "react-native-elements";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { ClassBlock, Section } from "@/interfaces/ClassBlock.interface";
import CustomBackButton from "@/components/CustomBackButton";
import { colors } from "@/constants/Colors";
import { useIsFocused } from "@react-navigation/native";
import { ClassTimes } from "@/interfaces/StudentEnrollment.interface";

interface CurrentBlock {
  requirement_type: string;
  section_id: string;
  classes: CurrentBlockSection[];
}

interface CurrentBlockSection {
  course_id: string;
  class_id: string;
  requirement_type: string;
  section_id: string;
  times: ClassTimes[];
  course_name: string;
}

export default function SwapClassBlockScreen() {

  // uses student from context
  const { studentID } = useUser();

  // for overlay
  const [visible, setVisible] = useState(false);
  const isVisible = useIsFocused();
  const [loading, setLoading] = useState(true);

  const [blocks, setBlocks] = useState<ClassBlock[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<ClassBlock>();
  const [currentBlock, setCurrentBlock] = useState<CurrentBlock>();
  const [visibleCurrent, setVisibleCurrent] = useState(false);

  const toggleOverlay = () => {
    setVisible(!visible);
  };

  const toggleCurrentBlockModal = () => {
    setVisibleCurrent(!visibleCurrent);
  };

  const getCurrentBlock = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    setLoading(true);
    try {
      const response = await Axios.get(`${api}/student/${studentID}/current-block`);

      console.log("Fetched current block: ", response.data);
      if (response.data.data) {
        let sections = [];
        for (let section of response.data.data.classes) {
          let times = await Axios.get(`${api}/course/times?section_id=${section.section_id}&class_id=${section.class_id}`);

          sections.push({
            section_id: section.section_id,
            class_id: section.class_id,
            requirement_type: section.requirement_type,
            course_id: section.course_id,
            course_name: section.course_name,
            times: times.data.data,
          })
          setCurrentBlock({
            requirement_type: response.data.data.requirement_type,
            section_id: response.data.data.section_id,
            classes: sections
          });
        }
      }

    } catch (error) {
      console.error("Error fetching current block data:", error);
    }
    setLoading(false);
  }


  const getAvailableBlocks = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    setLoading(true);
    try {

      const response = await Axios.get(`${api}/student/${studentID}/available-blocks`);

      console.log("Fetched available block data:", response.data);
      if (response.data.data) {

        const availableBlocks: ClassBlock[] = [];

        for (let item of response.data.data) {
          let sections: Section[] = [];
          for (let section of item.sections) {
            let times = await Axios.get(`${api}/course/times?section_id=${section.id}&class_id=${section.class.id}`);

            sections.push({
              section_id: section.id,
              class_id: section.class_id,
              num_enrolled_students: section.num_enrolled_students,
              capacity: section.capacity,
              type: section.type,
              enrollment_status: section.enrollment_status,
              class: section.class,
              times: times.data.data,
            })
            console.log(times.data.data);
          }
          availableBlocks.push({
            block_id: item.block_id,
            sections: sections
          });
          console.log("sections: ", sections);
        }

        setBlocks(availableBlocks);
      }

    } catch (error) {
      console.error("Error fetching available block data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isVisible) {
      getCurrentBlock();
      getAvailableBlocks();
    }

  }, [isVisible]);

  const showAlert = () => {
    console.log("alert");
    Alert.alert('error', 'Your class block could not be swapped.',
      [{ text: "ok" }]
    );

  };

  const swapBlocks = async () => {
    try {
      let response = await Axios.post(`${api}/student/${studentID}/swap-block`, {
        new_block_id: selectedBlock?.block_id
      });

    } catch (error) {
      console.error("error swapping class blocks: ", error);
      showAlert();
    }
    toggleOverlay();
    getAvailableBlocks();
    getCurrentBlock();
  }

  const renderTimeItem = ({
    item,
  }: { item: ClassTimes; }) => {
    return <Text style={styles.timeText}>{capitalizeFirstLetter(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
  };


  function capitalizeFirstLetter(val: string) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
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

      const renderDropTimeItem = ({ item }: { item: ClassTimes }) => {
        return (
          <Text style={[styles.timeText, {color: colors.alertRed, fontSize: 12}]}>{capitalizeFirstLetter(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
      }
  
      const renderAddTimeItem = ({ item }: { item: ClassTimes }) => {
        return (
          <Text style={[styles.timeText, {color: colors.sheridanNavy, fontSize: 12}]}>{capitalizeFirstLetter(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
        )
      }

  const renderClassBlockItem = ({
    item,
  }: {
    item: ClassBlock;
  }) => {
    return (
      <View style={styles.classContainer}>
        <TouchableOpacity onPress={() => { toggleOverlay(); setSelectedBlock(item);}}>
        <Text style={styles.blockIDText}>{item.block_id}</Text>
          <FlatList data={item.sections} renderItem={renderClassBlockSectionItem}></FlatList>
          </TouchableOpacity>
      </View>
    );
  };

  const renderClassBlockSectionItem = ({
    item,
  }: {
    item: Section;
  }) => {
    let current_block = blocks.find(i => i.block_id == item.section_id);
    return (
      <View>
        <View style={styles.textContainer}>
          <View style={styles.classContent}>
            <Text style={styles.courseCode}>{item.class.course.id || "N/A"}</Text>
            <Text style={styles.lightText}>{item.section_id || "N/A"} - {item.class_id || "N/A"}</Text>
          </View>
          <Text style={styles.courseName}>{item.class.course.name || "N/A"}</Text>
          <FlatList data={item.times} renderItem={renderTimeItem} />
        </View>
        {current_block?.sections[current_block.sections.length - 1] != item ? <View style={styles.accentLine} /> : null}
      </View>

    );
  };

  const renderBlockDropSection = ({
    item,
  }: {
    item: CurrentBlockSection;
  }) => {
      return (
        <View style={[styles.textContainer, {marginBottom: 5}]}>
                                    <View style={styles.classContent}>
                                        <Text style={[styles.courseCode, { color: colors.alertRed, fontSize: 14 }]}>{item.course_id || "N/A"}</Text>
                                        <Text style={[styles.lightText, { color: colors.alertRed, fontSize: 14 }]}>{item.section_id || "N/A"} - {item.class_id || "N/A"}</Text>
                                    </View>
                                    <Text style={[styles.courseName, { color: colors.alertRed, fontSize: 14 }]}>{item.course_name || "N/A"}</Text>
                                    <FlatList data={item.times} renderItem={renderDropTimeItem} />
                                </View>
      )
  }

  const renderBlockAddSection = ({
    item,
  }: {
    item: Section;
  }) => {
      return (
        <View style={[styles.textContainer, {marginBottom: 5}]}>
                                    <View style={styles.classContent}>
                                        <Text style={[styles.courseCode, { color: colors.sheridanNavy, fontSize: 14 }]}>{item.class.course.id || "N/A"}</Text>
                                        <Text style={[styles.lightText, { color: colors.sheridanNavy, fontSize: 14 }]}>{item.section_id || "N/A"} - {item.class_id || "N/A"}</Text>
                                    </View>
                                    <Text style={[styles.courseName, { color: colors.sheridanNavy, fontSize: 14 }]}>{item.class.course.name || "N/A"}</Text>
                                    <FlatList data={item.times} renderItem={renderAddTimeItem} />
                                </View>
      )
  }

  

  const renderCurrentBlockSectionItem = ({
    item,
  }: {
    item: CurrentBlockSection;
  }) => {
    return (
      <View >
        <View style={styles.textContainer}>
          <View style={styles.classContent}>
            <Text style={styles.courseCode}>{item.course_id || "N/A"}</Text>
            <Text style={styles.lightText}>{item.section_id || "N/A"} - {item.class_id || "N/A"}</Text>
          </View>
          <Text style={styles.courseName}>{item.course_name || "N/A"}</Text>
          <FlatList data={item.times} renderItem={renderTimeItem} />
        </View>
        {currentBlock?.classes[currentBlock.classes.length - 1] != item ? <View style={styles.accentLine} /> : null}
      </View>

    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <CustomBackButton />
      {loading ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
        :
        <><Text style={styles.title}>Swap Class Blocks</Text>
          {currentBlock != null
            ?
            <><TouchableOpacity style={[styles.overlayButton, { backgroundColor: colors.sheridanBlue, flexDirection: 'row' }]} onPress={toggleCurrentBlockModal}>
              <Text style={[styles.overlayButtonText, { color: colors.white, fontSize: 14 }]}>Current Block: {currentBlock?.section_id}</Text><FontAwesome name='chevron-right' size={15} style={{ marginLeft: 8, color: colors.sheridanBlueLight }}></FontAwesome>
            </TouchableOpacity>
         
                <Modal visible={visibleCurrent} animationType="slide" transparent={true}>
                  <View style={{ backgroundColor: colors.sheridanNavyLight50, flex: 1, justifyContent: 'center' }}>
                    <View style={styles.modalContainer}>
                      <View style={styles.overlay}>
                        <TouchableOpacity style={{ alignSelf: 'flex-start', paddingTop: 10, paddingLeft: 10 }} onPress={toggleCurrentBlockModal}><FontAwesome name='times' size={20} style={{ color: colors.sheridanNavyLight50 }}></FontAwesome></TouchableOpacity>
                        <Text style={[styles.overlayTitle, { marginTop: 0 }]}>Current Block</Text>
                        <View style={styles.classContainer}>
                          <Text style={styles.blockIDText}>{currentBlock.section_id}</Text>
                          <View style={styles.classItem}>
                            <FlatList data={currentBlock.classes} renderItem={renderCurrentBlockSectionItem}></FlatList>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                </Modal>
                <Text style={[styles.title, { fontSize: 20 }]}>Available Class Blocks</Text>
                <FlatList data={blocks} renderItem={renderClassBlockItem}></FlatList>
       
              <Modal visible={visible} animationType="slide" transparent={true}>
                        <View style={{backgroundColor: colors.sheridanNavyLight50, flex:1, justifyContent:'center'}}>
                            <View style={styles.modalContainer}>
                        <View style={styles.overlay}>
                            <Text style={styles.overlayTitle}>Would you like to swap these blocks?</Text>
                            <View style={[styles.classItemDrop, {marginBottom: 0}]}>
                                <FlatList data={currentBlock?.classes} renderItem={renderBlockDropSection}></FlatList>
                            </View>
                            <FontAwesome name="arrow-down" size={20} style={{alignSelf: 'center', marginVertical: 20, color: colors.sheridanNavy}}></FontAwesome>
                            <View style={[styles.classItemDrop, {marginBottom: 0, borderColor: colors.sheridanNavy}]}>
                                <FlatList data={selectedBlock?.sections} renderItem={renderBlockAddSection}></FlatList>
                            </View>
                            
                            <TouchableOpacity onPress={async () => {
                              swapBlocks();
                  
                            } } style={[styles.overlayButton, { backgroundColor: colors.sheridanBlue, marginBottom: 10, marginTop: 40, width: 150 }]}>
                                <Text style={styles.overlayButtonConfirmText}>Swap</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => toggleOverlay()} style={[styles.overlayButton, { borderColor: colors.alertRed, borderWidth: 2, backgroundColor: colors.white, marginBottom: 40, width: 150 }]}>
                                <Text style={styles.overlayButtonCancelText}>Cancel</Text>
                            </TouchableOpacity>
</View>
</View>
                        </View>
                    </Modal> 
                    </>
            : <Text style={styles.noClasses}>No class blocks found.</Text>}</>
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
    marginVertical: 15,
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
    alignItems: 'center'
  },
  overlayButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 40,
    backgroundColor: colors.white,
    alignSelf: 'center',
  },
  overlayButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  overlay: {
    width: '100%',
    padding: 20,
    borderRadius: 40,
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  blockIDText: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 5,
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
  overlayTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.sheridanNavy,
    margin: 30,
    textAlign: 'center',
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

});