import { getAllCourses } from '@/service/apis';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import ToastManager, { Toast } from 'toastify-react-native';
import { useFocusEffect } from '@react-navigation/native';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;
const STANDARD_CARD_WIDTH = SCREEN_WIDTH * 0.65;
const SPACING = 20;

type Course = {
  id: string;
  title: string;
  description: string;
  category: 'standard' | 'premium';
  price: string;
  duration: string;
  instructor?: string;
  thumbnail: string;
  status?: string;
};

export default function UserCoursesScreen() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [standardCourses, setStandardCourses] = useState<Course[]>([]);
  const [premiumCourses, setPremiumCourses] = useState<Course[]>([]);

  // ✅ FETCH ALL COURSES
  const fetchCourses = async () => {
    try {
      const res = await getAllCourses({
        fields: [],
        conditions: [
          { condition: "status", value: "active", type: "equal" }
        ]
      });

      const data = res?.data?.data || [];

      const finalData = data.filter((c: any) => c.status !== "deleted");

      setCourses(finalData);

      const standard = finalData.filter((c: Course) => c.category === 'standard');
      const premium = finalData.filter((c: Course) => c.category === 'premium');

      setStandardCourses(standard);
      setPremiumCourses(premium);

    } catch (error) {
      console.log(error);
      Toast.error("Failed to load courses");
    }
  };

 useFocusEffect(
  useCallback(() => {
    fetchCourses();
  }, [])
);

  // ✅ PREMIUM CARD
  const PremiumCard = useCallback(({ course }: { course: Course }) => {
    return (
      <TouchableOpacity
        style={styles.cardWrapper}
        onPress={() =>
          router.push({
            pathname: '/courseDetails',
            params: { ...course, usertype: "user" },
          })
        }
      >
        <View style={styles.premiumCard}>
          <Image source={{ uri: course.thumbnail }} style={styles.cardImage} />
          <View style={styles.gradientOverlay} />

          <View style={styles.badgeContainer}>
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumLabel}>PREMIUM</Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.courseTitle}>{course.title}</Text>
            <Text style={styles.courseDesc}>{course.description}</Text>

            <View style={styles.cardFooter}>
              <Text style={styles.price}>{course.price}</Text>

              {/* <TouchableOpacity
                style={styles.enrollBtn}
                onPress={() => Toast.success("Enrolled 🚀")}
              >
                <Text style={styles.enrollText}>Enroll</Text>
              </TouchableOpacity> */}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, []);

  // ✅ STANDARD CARD
  const StandardCard = useCallback(({ course }: { course: Course }) => {
    return (
      <TouchableOpacity
        style={styles.standardCardWrapper}
        onPress={() =>
          router.push({
            pathname: '/courseDetails',
            params: { ...course, usertype: "user" },
          })
        }
      >
        <View style={styles.standardCard}>
          <Image source={{ uri: course.thumbnail }} style={styles.standardImage} />
          <View style={styles.standardOverlay} />

          <View style={styles.standardContent}>
            <Text style={styles.standardTitle}>{course.title}</Text>

            <View style={styles.standardFooter}>
              <Text style={styles.standardPrice}>{course.price}</Text>

              {/* <TouchableOpacity
                style={styles.smallEnroll}
                onPress={() => Toast.success("Enrolled 🚀")}
              >
                <Text style={{ color: "#000", fontWeight: "700" }}>Enroll</Text>
              </TouchableOpacity> */}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, []);

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="angle-left" size={28} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Courses</Text>

        <View style={{ width: 28 }} />
      </View>

      {/* SEARCH */}
      <View style={styles.searchContainer}>
        <FontAwesome name="search" size={18} color="#94A3B8" />
        <TextInput placeholder="Search courses..." style={styles.searchInput} />
      </View>

      {/* CONTENT */}
      <ScrollView>

        {/* PREMIUM */}
        <Text style={styles.sectionTitle}>Premium Courses</Text>
        <FlatList
          data={premiumCourses}
          horizontal
          renderItem={({ item }) => <PremiumCard course={item} />}
          keyExtractor={(item) => item.id}
        />

        {/* STANDARD */}
        <Text style={styles.sectionTitle}>Standard Courses</Text>
        <FlatList
          data={standardCourses}
          horizontal
          renderItem={({ item }) => <StandardCard course={item} />}
          keyExtractor={(item) => item.id}
        />

      </ScrollView>

      <ToastManager />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 30 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  headerTitle: { fontSize: 18, fontWeight: "700" },

  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    margin: 10,
    padding: 10,
    borderRadius: 10,
  },

  searchInput: { marginLeft: 10, flex: 1 },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    margin: 12,
  },

  cardWrapper: { width: 280, marginHorizontal: 10 },

  premiumCard: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
  },

  cardImage: { width: "100%", height: "100%" },

  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  cardContent: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
  },

  courseTitle: { color: "#fff", fontWeight: "700" },
  courseDesc: { color: "#ddd", fontSize: 12 },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  price: { color: "#FFD700", fontWeight: "800" },

  enrollBtn: {
    backgroundColor: "#fff",
    padding: 6,
    borderRadius: 6,
  },

  enrollText: { fontWeight: "700" },

  standardCardWrapper: { width: 200, marginHorizontal: 10 },

  standardCard: { height: 150, borderRadius: 12, overflow: "hidden" },

  standardImage: { width: "100%", height: "100%" },

  standardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  standardContent: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
  },

  standardTitle: { color: "#fff" },

  standardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  standardPrice: { color: "#FFD700" },

  smallEnroll: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 6,
    borderRadius: 6,
  },

  premiumBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#FFD700",
    padding: 5,
    borderRadius: 10,
  },

  premiumLabel: { fontSize: 10, fontWeight: "700" },
});