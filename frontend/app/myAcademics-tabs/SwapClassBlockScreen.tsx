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


export default function SwapClassBlockScreen() {

  // uses student from context
  const { studentID } = useUser();

  // for overlay
  const [visible, setVisible] = useState(false);

  const [blocks, setBlocks] = useState<ClassBlock[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<ClassBlock>();

  const toggleOverlay = () => {
    setVisible(!visible);
  };

  // fetches sections in cart
  const getAvailableBlocks = async () => {
    if (!studentID) {
      console.error("Student ID is missing");
      return;
    }
    try {
      const response = await Axios.get(`${api}/student/${studentID}/available-blocks`);

      console.log("Fetched available block data:", response.data.data);

      const availableBlocks: ClassBlock[] = [];

      for (let item of response.data.data) {

        availableBlocks.push({
          block_id: item.block_id,
          sections: item.sections
        });
      }
      setBlocks(availableBlocks);
    } catch (error) {
      console.error("Error fetching available block data:", error);
    }
  };

  useEffect(() => {
    getAvailableBlocks();
  }, []);

      const showAlert = () => {
          console.log("alert");
          Alert.alert('success', 'class block swapped',
              [{text: "ok"}]
          );
          
      };

  const renderClassBlockItem = ({
    item,
  }: {
    item: ClassBlock;
  }) => {
    return (
        <TouchableOpacity onPress={() => {
                        setSelectedBlock(item);
                        toggleOverlay();
                    }}>
      <View style={styles.classHistoryItem}>
        <View style={styles.classContent}>
          <View style={styles.textContainer}>
            <Text>
              {item.block_id || "N/A"}
            </Text>
            <FlatList data={item.sections} renderItem={renderClassBlockSectionItem}></FlatList>
          </View>
        </View>
      </View>
      </TouchableOpacity>
    );
  };

  const renderClassBlockSectionItem = ({
    item,
  }: {
    item: Section;
  }) => {
    return (
      <View style={styles.classHistoryItem}>
        <View style={styles.classContent}>
          <View style={styles.textContainer}>
            <Text>
              {item.id || "N/A"} - {item.class.id} - {item.class.course.id} {item.class.course.name}
            </Text>
          </View>
        </View>
      </View>
      
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <CustomBackButton/>

      <Text style={styles.title}>Available Class Blocks</Text>
      <FlatList data={blocks} renderItem={renderClassBlockItem}></FlatList>

      <Overlay style={styles.overlay} isVisible={visible} onBackdropPress={toggleOverlay}>
                          <View style={styles.overlayTitle}>
                              <Text>swap to {selectedBlock?.block_id}?</Text>
                              <TouchableOpacity onPress={async() => {
                                const response = await Axios.post(`${api}/student/${studentID}/swap-block`, {
                            new_block_id: selectedBlock?.block_id
                        });
                        showAlert();
                        toggleOverlay();
                              }} style={styles.overlayButtonConfirm}>
                                <Text style={styles.overlayButtonConfirmText}>swap</Text></TouchableOpacity>
                              <TouchableOpacity onPress={() => toggleOverlay()} style={styles.overlayButtonCancel}> 
                                <Text style={styles.overlayButtonCancelText}>cancel</Text>
                                </TouchableOpacity>

                          </View>
                      </Overlay>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  courseIDContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  overlay: {
    width: '85%',
    padding: 40,
    borderRadius: 40,
    flexDirection: 'column',
    alignItems: 'center'
  },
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
    overlayTitle: {
        margin: 15
    },
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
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
  title: {
    fontSize: 32,
    fontWeight: '300',
    textAlign: 'center',
    margin: 15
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
  header: {
    fontSize: 32,
    fontWeight: '500',
    marginBottom: 24,
    color: '#333',
    marginHorizontal: 12,
  },
  cardsContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  card: {
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    paddingVertical: 30,
    paddingHorizontal: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 40,
    marginRight: 16, // Space between the icon and the text
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardDescription: {
    marginTop: 8,
    fontSize: 14,
  },
  removeIcon: {
    padding: 5,
    alignSelf: 'center',
    marginRight: 20

  },

  sectionItem: {
    margin: 5,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    flex: 1
  },
  sectionInfo: {
    flexDirection: 'column',
    alignItems: 'flex-start',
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
});