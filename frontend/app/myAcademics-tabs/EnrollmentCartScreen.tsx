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
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { EnrollmentCart } from "@/interfaces/EnrollmentCart.interface";
import { Overlay } from "react-native-elements";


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

  // for overlay
  const [visible, setVisible] = useState(false);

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
      const response = await Axios.get(`${api}/student/${studentID}/cart`);

      console.log("Fetched enrollment Data:", response.data.data);
      const cartItems: CartItem[] = [];
      for (let item of response.data.data) {
        cartItems.push({
          sectionID: item.section_id,
          classID: item.class_id,
          courseCode: item.section.class.course.id,
          courseName: item.section.class.course.name,
          meetingTimes: []
        })
      }
      setCart(cartItems);
    } catch (error) {
      console.error("Error fetching enrollment data:", error);
    }
  };

  useEffect(() => {
    getEnrollmentCart();
  }, []);


  const renderClassItem = ({
    item,
  }: {
    item: CartItem;
  }) => {

    return (
      <View>
        <Text></Text>
        <Text>{item.sectionID}-{item.classID} {item.courseCode} {item.courseName}</Text>
      </View>
    );
  };

  const enroll = async () => {
    const success = [];
    const failure = [];
    for (let section of cart) {
      let response = await Axios.post(`${api}/student/${studentID}/enrollment`, {
        section_id: section.sectionID,
        class_id: section.classID
      });


    }
  }


  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Back Button */}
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

      <Text style={styles.title}>Enrollment Cart</Text>
      <FlatList data={cart} renderItem={renderClassItem}></FlatList>
      {/* <TouchableOpacity onPress={toggleOverlay}><Text>checkout</Text></TouchableOpacity> */}
      {/* <View style={styles.cardsContainer}>
        {cards.map((card, index) => (
          <Link href={card.link} asChild key={index}>
            <TouchableOpacity style={{ ...styles.card, backgroundColor: card.color }}>
              <View style={styles.cardContent}>
                <View style={styles.textContainer}>
                  <Text
                    style={{
                      ...styles.cardTitle,
                      color: card.color === '#fbdb3a' ? '#333' : '#FFF', // Dark text for yellow, white for others
                    }}
                  >
                    {card.title}
                  </Text>
                  <Text
                    style={{
                      ...styles.cardDescription,
                      color: card.color === '#fbdb3a' ? '#555' : '#EEE', // Adjust description text color
                    }}
                  >
                    {card.description}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </Link>
        ))}
      </View> */}
      <TouchableOpacity style={styles.button} onPress={toggleOverlay}>
        <Text style={styles.buttonText}>checkout</Text>
        </TouchableOpacity>
        <Link href='/myAcademics-tabs/ViewEligibleClassesScreen' asChild>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>class search</Text>
        </TouchableOpacity>
        </Link>
        
      <Overlay overlayStyle={styles.overlay} isVisible={visible} onBackdropPress={toggleOverlay}>
        <Text>are you sure you want to enroll in the following classes?</Text>
        <FlatList data={cart} renderItem={renderClassItem}></FlatList>
        <TouchableOpacity onPress={enroll} style={[styles.overlayButton, {backgroundColor: '#a9c2f3'}]}><Text style={[styles.overlayButtonText, {color: '#fff'}]}>yes, enroll</Text></TouchableOpacity>
        <TouchableOpacity onPress={toggleOverlay} style={[styles.overlayButton, {borderColor: '#f32f2f', borderWidth:2, backgroundColor:'#fff'}]}><Text style={[styles.overlayButtonText, {color: '#f32f2f'}]}>cancel</Text></TouchableOpacity>
        {/* <Button title="bye" onPress={toggleOverlay}></Button> */}
      </Overlay>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f3f3f3",
    margin: 0,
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
});
