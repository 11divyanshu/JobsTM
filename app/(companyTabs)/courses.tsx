import { getMyPostedCourse } from '@/service/apis';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  useEffect,
  useRef,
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
import Modal from 'react-native-modal';
import ToastManager from 'toastify-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;
const STANDARD_CARD_WIDTH = SCREEN_WIDTH * 0.65;
const SPACING = 20;
const HEADER_HEIGHT = 120;

// HARDCODED DATA with PROFESSIONAL THUMBNAILS
const HARDCODED_COURSES: Course[] = [
  {
    id: '1',
    title: 'Advanced React Native Mastery',
    description: 'Build production apps with animations, performance & native modules. Expo, Reanimated, Gesture Handler',
    category: 'premium',
    price: '₹9,999',
    duration: '12 Weeks',
    instructor: 'Divyanshu Pateria',
    rating: 4.9,
    thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '2',
    title: 'Premium Flutter Development',
    description: 'Cross-platform mastery with Riverpod, animations & Firebase integration',
    category: 'premium',
    price: '₹7,499',
    duration: '8 Weeks',
    instructor: 'Expert Team',
    rating: 4.8,
    thumbnail: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '3',
    title: 'React Native Fundamentals',
    description: 'Complete beginner course - Navigation, State Management, API calls',
    category: 'standard',
    price: '₹2,999',
    duration: '4 Weeks',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '4',
    title: 'JavaScript & TypeScript Pro',
    description: 'Master modern JS/TS - Async, Promises, Generics, React Hooks',
    category: 'standard',
    price: '₹1,999',
    duration: '3 Weeks',
    thumbnail: 'https://images.unsplash.com/photo-1518777668558-9f8b11a09ee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  },
  {
    id: '5',
    title: 'Node.js & Express Mastery',
    description: 'Build scalable APIs - Authentication, MongoDB, JWT, Deployment',
    category: 'premium',
    price: '₹8,999',
    duration: '10 Weeks',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf936?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  },
];

type Course = {
  id: string;
  title: string;
  description: string;
  category: 'standard' | 'premium';
  price: string;
  duration: string;
  instructor?: string;
  rating?: number;
  thumbnail: string;
};

export default function HomeCoursesScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [selectedLocation, setSelectedLocation] = useState('Bhopal, Madhya Pradesh');
  const [courses, setCourses] = useState<Course[]>([]);
  const [standardCourses, setStandardCourses] = useState<Course[]>([]);
  const [premiumCourses, setPremiumCourses] = useState<Course[]>([]);

  useEffect(() => {
    const getData = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('user_data');
        setUserData(jsonValue ? JSON.parse(jsonValue) : null);
      } catch (e) {
        console.log(e);
      }
    };
    getData();
  }, []);


 const postedCourses = async () => {
  try {
    const res = await getMyPostedCourse({
      fields: [],
      conditions: [
        { condition: "company_id", value: userData?.id, type: "equal" }
      ]
    });

    return res?.data.data || [];  
  } catch (error) {
    console.log(error);
    return [];
  }
};
 useEffect(() => {
  if (!userData?.id) return;  

  const fetchCourses = async () => {
    const data = await postedCourses();  
    console.log("courses ",  data)
    // fallback if API empty
    const finalData =  data; 

    setCourses(finalData);

    const standard = finalData.filter((c: Course) => c.category === 'standard');
    const premium = finalData.filter((c: Course) => c.category === 'premium');

    setStandardCourses(standard);
    setPremiumCourses(premium);
  };

  fetchCourses();
}, [userData?.id]);  

  const PremiumCourseCard = useCallback(({ course }: { course: Course }) => {
    const handlePress = () => {
      router.push({
        pathname: '/courseDetails',
        params: { ...course, usertype: userData?.usertype },
      });
    };

    return (
      <TouchableOpacity
        style={styles.cardWrapper}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        <View style={styles.premiumCard}>
          <Image source={{ uri: course.thumbnail }} style={styles.cardImage} />
          <View style={styles.gradientOverlay} />

          <View style={styles.badgeContainer}>
            <View style={styles.premiumBadge}>
              {/* <FontAwesome name="crown" size={12} color="#1E293B" /> */}
              <Text style={styles.premiumLabel}>PREMIUM</Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.titleRatingRow}>
              <Text style={styles.courseTitle} numberOfLines={2}>{course.title}</Text>
              {/* {course.rating && (
                <View style={styles.ratingContainer}>
                  <FontAwesome name="star" size={12} color="#FCD34D" />
                  <Text style={styles.ratingText}>{course.rating}</Text>
                </View>
              )} */}
            </View>

            <Text style={styles.courseDesc} numberOfLines={2}>{course.description}</Text>

            <View style={styles.cardFooter}>
              <View style={styles.priceDuration}>
                <Text style={styles.price}>{course.price}</Text>
                <Text style={styles.duration}>{course.duration}</Text>
              </View>
              <Text style={styles.instructor}>{course.instructor || 'Expert Team'}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [userData?.usertype, router]);

  const StandardCourseCard = useCallback(({ course }: { course: Course }) => {
    const handlePress = () => {
      router.push({
        pathname: '/courseDetails',
        params: { ...course, usertype: userData?.usertype },
      });
    };

    return (
      <TouchableOpacity
        style={styles.standardCardWrapper}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        <View style={styles.standardCard}>
          <Image source={{ uri: course.thumbnail }} style={styles.standardImage} />
          <View style={styles.standardOverlay} />
          <View style={styles.standardContent}>
            <Text style={styles.standardTitle} numberOfLines={1}>{course.title}</Text>
            <View style={styles.standardFooter}>
              <Text style={styles.standardPrice}>{course.price}</Text>
              <FontAwesome name="arrow-right" size={16} color="#fff" />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [userData?.usertype, router]);

  const renderPremiumCarousel = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Premium Courses</Text>
        <Text style={styles.sectionCount}>({premiumCourses.length})</Text>
      </View>

      <FlatList
        data={premiumCourses}
        renderItem={({ item }) => <PremiumCourseCard course={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + SPACING}
        snapToAlignment="center"
        decelerationRate="fast"
        contentContainerStyle={styles.carouselContent}
        keyExtractor={(item) => item.id}
        bounces={false}
      />
    </View>
  );

  const renderStandardCarousel = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Standard Courses</Text>
        <Text style={styles.sectionCount}>({standardCourses.length})</Text>
      </View>

      <FlatList
        data={standardCourses}
        renderItem={({ item }) => <StandardCourseCard course={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={STANDARD_CARD_WIDTH + 16}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={styles.standardCarouselContent}
        keyExtractor={(item) => item.id}
        bounces={false}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="angle-left" size={28} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Courses</Text>

        <TouchableOpacity>
          {/* <FontAwesome name="bookmark-o" size={22} color="#333" /> */}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <FontAwesome name="search" size={18} color="#94A3B8" />
        <TextInput
          placeholder="Search courses..."
          style={styles.searchInput}
          placeholderTextColor="#94A3B8"
        />
      </View>

      {/* Main Content */}
      {!!(premiumCourses.length || standardCourses.length) ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {renderPremiumCarousel()}
          {renderStandardCarousel()}

          <View style={styles.ctaSection}>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={() => router.push('/postCourse')}
              activeOpacity={0.9}
            >
              <FontAwesome name="plus-circle" size={24} color="#fff" />
              <Text style={styles.ctaText}>Post New Course</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <FontAwesome name="graduation-cap" size={80} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Courses Yet</Text>
          <Text style={styles.emptySubtitle}>Post your first course and start earning</Text>
          <TouchableOpacity
            style={styles.emptyCta}
            onPress={() => router.push('/postCourse')}
          >
            <Text style={styles.emptyCtaText}>Post First Course</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FAB */}
      {/* <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/postCourse')}
      >
        <FontAwesome name="plus" size={20} color="#fff" />
      </TouchableOpacity> */}

      <ToastManager />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 30,
    flex: 1
  },


  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#fff",
    marginBottom: 12,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  headerContent: {
    flex: 1,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    gap: 12,
  },
  locationTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  locationSub: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  profileImage: {
    width: 44,
    height: 44,
  },

  // Search - Clean and centered
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF2F5',
    borderRadius: 12,
    paddingHorizontal: 10,
    marginBottom: 10
  },
  searchInput: {
    flex: 1,
    padding: 10,
    marginLeft: 6
  },

  // Sections - Consistent structure
  section: {
    marginTop: 10,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },

  // Carousels
  carouselContent: {
    paddingHorizontal: 15,
    gap: SPACING,
  },
  standardCarouselContent: {
    paddingHorizontal: 15,
    gap: 15,
  },

  // Premium Card - Consistent proportions
  cardWrapper: {
    width: CARD_WIDTH,
  },
  premiumCard: {
    height: 260,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
    backgroundColor: '#fff',
  },
  cardImage: {
    width: '100%',
    height: 140,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  badgeContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCD34D',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  premiumLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
  },
  cardContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  titleRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  courseTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 22,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  courseDesc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceDuration: {
    gap: 2,
  },
  price: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FCD34D',
  },
  duration: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
  },
  instructor: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },

  // Standard Card - Consistent with premium
  standardCardWrapper: {
    width: STANDARD_CARD_WIDTH,
    marginRight: 16,
  },
  standardCard: {
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  standardImage: {
    width: '100%',
    height: 110,
  },
  standardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  standardContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  standardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  standardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  standardPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FCD34D',
  },

  // Layout
  scrollContent: {
    paddingBottom: 120,
  },
  ctaSection: {
    margin: 16,
    marginTop: 8,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007BFF',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // FAB - Consistent positioning
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    backgroundColor: '#4F46E5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },

  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  emptyCta: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 36,
    paddingVertical: 16,
    borderRadius: 16,
  },
  emptyCtaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});