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
  Modal,
} from "react-native";
import Axios, { AxiosResponse } from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { EnrollmentCart } from "@/interfaces/EnrollmentCart.interface";
import { Overlay } from "react-native-elements";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { useIsFocused } from "@react-navigation/native";
import CustomBackButton from "@/components/CustomBackButton";
import { colors } from "@/constants/Colors";
import { ActivityIndicator } from "react-native";


// interfaces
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

export default function EnrollmentCartScreen() {

  // uses student from context
  const { studentID } = useUser();

  const isVisible = useIsFocused();

  // for overlay
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const toggleOverlay = () => {
    setVisible(!visible);
  };

  // enrollment cart
  const [cart, setCart] = useState<CartItem[]>([]);

  const cards: { title: string; description: string; link: Href; color: string; }[] = [
    //{ title: 'Checkout', description: 'Enroll in all classes in your cart', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: '#0068ff'},
    { title: 'Class Search', description: 'Search all classes you are eligible to add', link: '/myAcademics-tabs/ViewEligibleClassesScreen', color: '#d075ff' }
  ];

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

  useEffect(() => {
    if (isVisible) {
      getEnrollmentCart();
    }
  }, [isVisible]);


  const renderClassItem = ({
    item,
  }: {
    item: CartItem;
  }) => {

    return (
      <View style={styles.sectionItem}>
        <TouchableOpacity
          onPress={async () => {
            let cartRemover = cart;
            cartRemover.splice(cartRemover.indexOf(item), 1);
            setCart(cartRemover);
            const response = await Axios.delete(`${api}/student/${studentID}/cart`, {
              params: {
                section_id: item.sectionID,
                class_id: item.classID
              }
            });
            getEnrollmentCart();

          }}
          style={styles.removeIcon}
        >
          <FontAwesome name="trash" size={20} style={styles.trashIcon} />
        </TouchableOpacity>
        <View style={styles.textContainer}>
          <View style={styles.classContent}>
            <Text style={styles.courseCode}>{item.courseCode || "N/A"}</Text>
            <Text style={styles.lightText}>{item.sectionID || "N/A"} - {item.classID || "N/A"}</Text>
          </View>
          <Text style={styles.courseName}>{item.courseName || "N/A"}</Text>
          <FlatList data={item.meetingTimes} renderItem={renderTimeItem} />
        </View>
      </View>
    );
  };


  const renderClassItemConfirm = ({
    item,
  }: {
    item: CartItem;
  }) => {

    return (
      <>
        <View style={styles.sectionItemConfirm}>
          <View style={styles.sectionInfo}>
            <View style={styles.courseIDContainer}>
              <Text style={{ fontWeight: 400, fontSize: 16 }}>{item.courseCode}</Text>
              <Text style={{ paddingLeft: 10, fontWeight: 400, color: colors.darkGrey }}> {item.sectionID} - {item.classID}</Text>
            </View>
            <Text style={{ fontWeight: 500, fontSize: 16 }}>
              {item.courseName}
            </Text>
            <View>
              <FlatList data={item.meetingTimes} renderItem={renderTimeItem}></FlatList>
            </View>
          </View>
        </View>
        {cart[cart.length - 1] != item ? <View style={styles.accentLine} /> : null}</>
    );
  };

  const enroll = async () => {
    let success = "";
    let failure = "";
    for (let section of cart) {
      let response = await Axios.post(`${api}/student/${studentID}/enrollment`, {
        section_id: section.sectionID,
        class_id: section.classID
      });
      if (response && response.data) {
        success += `${section.courseCode}, `;
      } else {
        failure += `${section.courseCode}, `;
      }
      console.log(response);
    }
    if (failure.length > 0) {
      console.log("alert: section(s) could not be enrolled. error: ", failure.substring(0, failure.length - 1));
      Alert.alert('Error', `The following sections could not be enrolled: ${failure.substring(0, failure.length - 1)}`, [{ text: "ok" }]);
    } else {
      console.log("alert: cart checked out. enrolled in sections: ", success);
      Alert.alert('Success', 'You have been enrolled!', [{ text: "ok" }]);
    }
    getEnrollmentCart();
  }

  // alert for removing section
  const showRemoveAlert = (response: AxiosResponse) => {
    if (response && response.data) {
      console.log("alert: section removed", response.data);
      Alert.alert('success', 'section removed from cart', [{ text: "ok" }]);
    } else {
      console.log("alert: section could not be removed. error: ", response);
      Alert.alert('Error', 'Section could not be removed', [{ text: "ok" }]);
    }

  };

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

  const renderTimeItem = ({ item }: { item: MeetingTimes }) => {
    return (
      <Text style={styles.timeText}>{capitalize(item.day)} {formatTime(item.start_time)} - {formatTime(item.end_time)}</Text>
    )
  }

  const checkValidCart = () => {
    if (cart.length > 0) {
      toggleOverlay();
    } else {
      Alert.alert('Empty Cart', 'Your cart is empty! Add some classes and try again.', [{ text: "ok" }]);
    }
  }

  return (
    <SafeAreaView style={styles.container}>

      <CustomBackButton />
      {loading
        ? <View style={styles.spinnerContainer}><ActivityIndicator size="large" color={colors.sheridanPink} style={styles.spinner} /></View>
        :

        <><Text style={styles.title}>Enrollment Cart</Text>
          {cart.length > 0
            ?
            <><FlatList data={cart} renderItem={renderClassItem} /><Link href='/myAcademics-tabs/ViewEligibleClassesScreen' asChild>
              <TouchableOpacity style={styles.classSearchButton}>
                <Text style={[styles.buttonText, styles.classSearchButtonText]}>class search</Text>
              </TouchableOpacity>
            </Link><TouchableOpacity style={styles.checkoutButton} onPress={checkValidCart}>
                <Text style={[styles.buttonText, styles.confirmButtonText]}>checkout</Text>
              </TouchableOpacity>
              <Modal visible={visible} animationType="slide" transparent={true}>
                <View style={{ backgroundColor: colors.sheridanNavyLight50, flex: 1, justifyContent: 'center' }}>
                  <View style={styles.modalContainer}>
                    <View style={styles.overlay}>
                      <Text style={styles.overlayText}>Confirm Enrollment</Text>
                      <FlatList data={cart} renderItem={renderClassItemConfirm} style={{ marginBottom: 30 }}></FlatList>
                      <TouchableOpacity onPress={() => { enroll(); toggleOverlay(); }} style={[styles.overlayButton, { backgroundColor: colors.sheridanBlue, marginBottom: 10 }]}><Text style={[styles.overlayButtonText, { color: colors.white }]}>Enroll</Text></TouchableOpacity>
                      <TouchableOpacity onPress={toggleOverlay} style={[styles.overlayButton, { borderColor: colors.alertRed, borderWidth: 2, backgroundColor: colors.white }]}><Text style={[styles.overlayButtonText, { color: colors.alertRed }]}>Cancel</Text></TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal></>
            : <><Text style={styles.noClasses}>Your cart is empty.</Text><View style={{ flexDirection: 'column', justifyContent: 'flex-end', flexGrow: 1, marginBottom: 40 }}>
              <Link href='/myAcademics-tabs/ViewEligibleClassesScreen' asChild>
                <TouchableOpacity style={styles.classSearchButton}>
                  <Text style={[styles.buttonText, styles.classSearchButtonText]}>class search</Text>
                </TouchableOpacity></Link></View></>
          }
        </>
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  accentLine: {
    width: '100%',
    height: 1,
    marginVertical: 10,
    backgroundColor: '#c2c2c2ff',
    borderRadius: 2,
    alignSelf: 'center',
  },
  overlayText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.sheridanNavy,
    marginBottom: 20,
  },
  trashIcon: {
    color: colors.alertRed,
  },
  courseIDContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  overlay: {
    width: '85%',
    padding: 30,
    borderRadius: 40,
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 100,
    backgroundColor: '#fff',
    marginHorizontal: 10,
    elevation: 1
  },
  buttonText: {
    fontSize: 20,
    lineHeight: 21,
    fontWeight: '500',
    letterSpacing: 0.25,
  },
  checkoutButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 100,
    marginHorizontal: 10,
    elevation: 1,
    backgroundColor: colors.sheridanPink,
    marginBottom: 20,
    width: "80%",
    alignSelf: 'center',
  },
  confirmButton: {
    backgroundColor: colors.sheridanPink,
  },
  confirmButtonText: {
    color: colors.white,
  },
  classSearchButtonText: {
    color: colors.sheridanNavy,
  },
  classSearchButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 100,
    backgroundColor: colors.white,
    marginBottom: 10,
    elevation: 1,
    borderWidth: 2,
    borderColor: colors.sheridanNavy,
    marginHorizontal: 10,
    width: "80%",
    alignSelf: 'center',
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
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLightGrey,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.darkGrey,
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
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 15,
    color: colors.sheridanNavy,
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
  sectionItemConfirm: {
    marginHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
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
    backgroundColor: colors.sheridanBlue,
    margin: 10,
  },
  overlayButtonCancel: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    width: 150,
    borderRadius: 40,
    margin: 10,
    borderColor: colors.alertRed,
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
    color: colors.alertRed,

  },
  classItem: {
    marginBottom: 15,
    marginHorizontal: 15,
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
  spinner: {
    flex: 1,
    alignSelf: "center",
  },
  spinnerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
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
