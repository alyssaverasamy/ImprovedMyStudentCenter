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

// Defining the type for grouped data (courses grouped by term)
interface GroupedData {
  title: string;
  data: (EnrollmentCart | { isHeader: boolean; title: string })[];
  startDate: string; // Used for sorting by term start date
}

interface CartItem {
  sectionID: string;
        classID: string;}
interface MeetingTimes {
  day: string;
  start_time: string;
  end_time: string;
};

export default function EnrollmentCartScreen() {

    const cards: { title: string; description: string; link: Href; color: string;}[] = [
        //{ title: 'Checkout', description: 'Enroll in all classes in your cart', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: '#0068ff'},
        { title: 'Class Search', description: 'Search all classes you are eligible to add', link: '/myAcademics-tabs/ViewEligibleClassesScreen', color: '#d075ff'}
      ];

   // Get studentID from context
  const { studentID } = useUser();
  const [visible, setVisible] = useState(false);
  const toggleOverlay = () => {
    setVisible(!visible);
};
  // State to hold grouped class history data
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

// Fetch class history data from the backend API
const getCurrentEnrollments = async () => {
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
        classID: item.class_id
      })
    }
    setCart(cartItems);
  } catch (error) {
    console.error("Error fetching enrollment data:", error);
  }
};

  useEffect(() => {
    getCurrentEnrollments();
  }, []);

  
  const renderClassItem = ({
    item,
  }: {
    item: CartItem;
  }) => {
  
    return (
      <View>
        <Text>{item.sectionID}-{item.classID}</Text>
      </View>
    );
  };

  const enroll = async() => {
    const success = [];
    const failure = [];
    for (let section of cart) {
      let response = await Axios.post(`${api}/student/${studentID}/enrollment`, {
        section_id: section.sectionID,
        class_id: section.classID
      });
      
    
  }}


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
<TouchableOpacity onPress={toggleOverlay}><Text>checkout</Text></TouchableOpacity>
        <View style={styles.cardsContainer}>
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
        </View>
        <Overlay isVisible={visible} onBackdropPress={toggleOverlay}>
          <Text>are you sure you want to enroll in the following classes?</Text>
                <FlatList data={cart} renderItem={renderClassItem}></FlatList>
                <TouchableOpacity onPress={enroll}><Text>yes, enroll</Text></TouchableOpacity>
                <TouchableOpacity onPress={toggleOverlay}><Text>cancel</Text></TouchableOpacity>
                {/* <Button title="bye" onPress={toggleOverlay}></Button> */}
            </Overlay>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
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
