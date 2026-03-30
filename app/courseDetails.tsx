import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ToastManager from 'toastify-react-native';

import type { Course } from '../components/HomeCoursesScreen'; // re‑export from your HomeCoursesScreen

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

const ViewCoursePage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [userData, setUserData] = useState<any>(null);
  const [course, setCourse] = useState<Course | null>(null);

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

  useEffect(() => {
    // Reconstruct the course from the sent params
    const c = {
      id: String(params.id ?? ''),
      title: String(params.title ?? ''),
      description: String(params.description ?? ''),
      category: params.category === 'premium' ? 'premium' : 'standard',
      price: String(params.price ?? ''),
      duration: String(params.duration ?? ''),
      instructor: params.instructor
        ? String(params.instructor)
        : undefined,
      rating: params.rating ? parseFloat(String(params.rating)) : undefined,
      thumbnail: String(params.thumbnail ?? ''),
    } satisfies Course;
    setCourse(c);
  }, []);

  if (!course) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <FontAwesome name="angle-left" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Course</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No course data</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="angle-left" size={28} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course Details</Text>
        {userData?.usertype === 'company' && (
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: '/editCourse',
                params: { ...course },
              })
            }
          >
            <FontAwesome name="pencil" size={20} color="#007BFF" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Cover Card (same style as HomeCourses premium) */}
        <View style={styles.premiumCard}>
          <Image source={{
            uri: course.thumbnail || 'https://via.placeholder.com/400x300.png?text=Course',
          }} style={styles.cardImage} />
          <View style={styles.gradientOverlay} />

          <View style={styles.badgeContainer}>
            <View style={styles.premiumBadge}>
              {/* <FontAwesome name="crown" size={12} color="#1E293B" /> */}
              <Text style={styles.premiumLabel}>
                {course.category.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.titleRatingRow}>
              <Text style={styles.courseTitle} numberOfLines={2}>
                {course.title}
              </Text>
              {/* {course.rating !== undefined && course.rating !== null && (
                <View style={styles.ratingContainer}>
                  <FontAwesome name="star" size={12} color="#FCD34D" />
                  <Text style={styles.ratingText}>{course.rating}</Text>
                </View>
              )} */}
            </View>

            <Text style={styles.courseDesc} numberOfLines={2}>
              {course.description}
            </Text>

            <View style={styles.cardFooter}>
              <View style={styles.priceDuration}>
                <Text style={styles.price}>{course.price}</Text>
                <Text style={styles.duration}>{course.duration}</Text>
              </View>
              <Text style={styles.instructor}>
                {course.instructor || 'Expert Team'}
              </Text>
            </View>
          </View>
        </View>

        {/* Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleBig}>Course Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>
              {course.category === 'premium' ? 'Premium' : 'Standard'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{course.duration}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Price</Text>
            <Text style={styles.detailValue}>{course.price}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Instructor</Text>
            <Text style={styles.detailValue}>
              {course.instructor || 'Expert Team'}
            </Text>
          </View>
        </View>

        {/* Full description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleBig}>Description</Text>
          <Text style={styles.descriptionText}>{course.description}</Text>
        </View>

        {/* Company‑only actions */}
        {userData?.usertype === 'company' && (
          <View style={styles.ctaSection}>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={() =>
                router.push({
                  pathname: '/editCourse',
                  params: { ...course, isEditing: true },
                })
              }
              activeOpacity={0.9}
            >
              <FontAwesome name="pencil" size={20} color="#fff" />
              <Text style={styles.ctaText}>Edit Course</Text>
            </TouchableOpacity>

            {/* <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: '#EF4444' }]}
              activeOpacity={0.9}
            >
              <FontAwesome name="trash" size={20} color="#fff" />
              <Text style={styles.ctaText}>Delete Course</Text>
            </TouchableOpacity> */}
          </View>
        )}
      </ScrollView>

      <ToastManager />
    </View>
  );
};

export default ViewCoursePage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
    marginTop: 30
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 80,
  },

  // Copy‑pasted from HomeCoursesScreen premium card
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
    marginBottom: 20,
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

  // Section styling
  section: {
    marginBottom: 24,
  },
  sectionTitleBig: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  descriptionText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
  },

  // CTA buttons
  ctaSection: {
    marginTop: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007BFF',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginBottom: 10,
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
});