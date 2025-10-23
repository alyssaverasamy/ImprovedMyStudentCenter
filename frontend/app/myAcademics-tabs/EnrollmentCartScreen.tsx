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
  Alert,
  NativeEventEmitter,
  NativeModules,
} from "react-native";
import Axios from "axios";
import { ClassHistory } from "../../interfaces/ClassHistory.interface";
import { Href, Link, router } from "expo-router";
import { useUser } from "../../services/UserContext";
import { api } from "../../constants/apiLinks";
import { EnrollmentCart } from "@/interfaces/EnrollmentCart.interface";

const { WatchBridge } = NativeModules;
const watchEmitter = new NativeEventEmitter(WatchBridge);

// Defining the type for grouped data (courses grouped by term)
interface GroupedData {
  title: string;
  data: (EnrollmentCart | { isHeader: boolean; title: string })[];
  startDate: string; // Used for sorting by term start date
}

export default function EnrollmentCartScreen() {

    const cards: { title: string; description: string; link: Href; color: string;}[] = [
        { title: 'Checkout', description: 'Enroll in all classes in your cart', link: '/myAcademics-tabs/CurrentEnrollmentsScreen', color: '#0068ff'},
        { title: 'Class Search', description: 'Search all classes you are eligible to add', link: '/myAcademics-tabs/ClassHistoryScreen', color: '#d075ff'}
      ];

   // Get studentID from context
  const { studentID } = useUser();

  // State to hold grouped class history data
  const [groupedData, setGroupedData] = useState<GroupedData[]>([]);

// Fetch class history data from the backend API
const getCurrentEnrollments = async () => {
  if (!studentID) {
    console.error("Student ID is missing");
    return;
  }
  try {
    const response = await Axios.get(`${api}/student/${studentID}/cart`, {
      params: { student_id: studentID }, // Pass student_id as a query parameter
    });

    console.log("Fetched enrollment Data:", response.data);

    const grouped = groupClassesByTerm(response.data);
    setGroupedData(grouped);
  } catch (error) {
    console.error("Error fetching enrollment data:", error);
  }
};

  // Function to group classes by term and sort them in descending order by start date
  const groupClassesByTerm = (data: EnrollmentCart[]): GroupedData[] => {
    const grouped: { [key: string]: { title: string; data: EnrollmentCart[]; startDate: string } } =
      {};

    // Iterate over each class history entry
    data.forEach((item) => {
      const term = item.term.desc; // Term description (e.g., "Fall 2023")
      const startDate = item.term.start_date; // Start date of the term

      // Initialize a term group if it doesn't already exist
      if (!grouped[term]) {
        grouped[term] = {
          title: term,
          data: [],
          startDate,
        };
      }
      // Add the class to the appropriate term group
      grouped[term].data.push(item);
    });

    // Convert grouped data into an array, sort by start date, and add a header for each term
    return Object.values(grouped)
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      .map((group) => ({
        title: group.title, // Term title
        startDate: group.startDate, // Term start date
        data: [
          { isHeader: true, title: group.title }, // Adds the header object to the data (the term)
          ...group.data, // Append the classes for the term
        ],
      }));
  };

  useEffect(() => {
    getCurrentEnrollments();
  }, []);

  // 🔹 WATCH COMMUNICATION START
  useEffect(() => {
    const subscription = watchEmitter.addListener("WatchMessage", async (message: any) => {
      if (message.event === "cartCheckout") {
        console.log("🕹️ Checkout initiated from Watch:", message);
        await handleWatchCheckout(message);
      }
    });

    return () => subscription.remove();
  }, [studentID]);

  const handleWatchCheckout = async (msg: any) => {
    try {
      const response = await Axios.post(`${api}/student/${studentID}/checkout`, {
        student_id: studentID,
        totalCredits: msg.totalCredits,
        classCount: msg.count,
      });

      console.log("✅ Checkout response:", response.data);

      Alert.alert("Checkout Successful", "Your classes have been enrolled.");

      await WatchBridge.sendCartStatusToWatch(
        JSON.stringify({
          type: "cart.checkout.complete",
          status: "success",
          enrolled: response.data.enrolledCount ?? msg.count,
        })
      );
    } catch (error) {
      console.error("❌ Checkout failed:", error);
      await WatchBridge.sendCartStatusToWatch(
        JSON.stringify({
          type: "cart.checkout.complete",
          status: "failed",
        })
      );
    }
  };
  // 🔹 WATCH COMMUNICATION END

  
  const renderClassItem = ({
    item,
  }: {
    item: EnrollmentCart | { isHeader: boolean; title: string };
  }) => {
    if ("isHeader" in item) {
    // If the item is a header, display the term name
    return <Text style={styles.termHeader}>{item.title}</Text>;
    }
  
    return (
      <View style={styles.classHistoryItem}>
        <View style={styles.classContent}>
          <View style={styles.textContainer}>
            <Text>
              {/* {item.class.id || "N/A"} - {item.class.course.name || "N/A"} */}
            </Text>
          </View>
        </View>
      </View>
    );
  };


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
      <SectionList
        sections={groupedData}
        keyExtractor={(item, index) =>
          "isHeader" in item ? `${item.title}-${index}` : item.id?.toString() || index.toString()
        }
        renderItem={renderClassItem}
      />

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

