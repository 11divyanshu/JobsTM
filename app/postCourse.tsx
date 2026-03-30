import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Modal from 'react-native-modal';
import ToastManager, { Toast } from 'toastify-react-native';
import { postCourse } from '@/service/apis';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.9;

type CourseFormData = {
  title: string;
  description: string;
  category: 'standard' | 'premium';
  price: string;
  duration: string;
  instructor: string;
  postedBy: string;  // NEW FIELD ADDED
  rating: number;
  thumbnail: string | null;
};

export default function PostCourseScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    description: '',
    category: 'standard',
    price: '',
    duration: '',
    instructor: '',
    postedBy: '',
    rating: 0,
    thumbnail: null,
  });
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const getUserData = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('user_data');
        if (jsonValue) {
          const parsed = JSON.parse(jsonValue);
          setUserData(parsed);
          
          // Auto-fill instructor and postedBy from user data
          setFormData(prev => ({
            ...prev,
            postedBy: parsed.companyname
          }));
        }
      } catch (e) {
        console.log('Error loading user data:', e);
      }
    };
    getUserData();
  }, []);

  const pickImage = async () => {
    setShowImagePicker(false);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please grant permission to select images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setFormData(prev => ({ ...prev, thumbnail: result.assets[0].uri }));
    }
  };

  const takePhoto = async () => {
    setShowImagePicker(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please grant camera permission');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setFormData(prev => ({ ...prev, thumbnail: result.assets[0].uri }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Course title is required');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Description is required');
      return false;
    }
    if (!formData.price.trim()) {
      Alert.alert('Error', 'Price is required');
      return false;
    }
    if (!formData.duration.trim()) {
      Alert.alert('Error', 'Duration is required');
      return false;
    }
    if (!formData.postedBy.trim()) {  // NEW VALIDATION
      Alert.alert('Error', 'Company name is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
  if (!validateForm()) return;

  setIsLoading(true);
  try {
    const payload = {
      fields: [
        "title",
        "description",
        "category",
        "price",
        "duration",
        "instructor",
        "postedBy",
        "rating",
        "thumbnail",
        "company_id",
        "created_at",
        "updated_at"
      ],
      inserts: {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: formData.price,
        duration: formData.duration,
        instructor: formData.instructor,
        posted_by: formData.postedBy,
        rating: formData.rating,
        thumbnail: formData.thumbnail,
        company_id: userData?.id,
      }
    };

    const response = await postCourse(payload);

    console.log("API Response:", response.data);

    Toast.success('Course posted successfully! 🎉'); 
    router.push('/(companyTabs)/courses');

  } catch (error: any) {
    console.log("API Error:", error?.response?.data || error);
    Toast.success('Failed to post course');
  } finally {
    setIsLoading(false);
  }
};

  const updateFormField = useCallback((field: keyof CourseFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        onKeyboardWillShow={() => setIsKeyboardVisible(true)}
        onKeyboardWillHide={() => setIsKeyboardVisible(false)}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <FontAwesome name="angle-left" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post New Course</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Thumbnail Section */}
        <View style={styles.thumbnailSection}>
          <Text style={styles.sectionTitle}>Course Thumbnail</Text>
          <TouchableOpacity 
            style={[
              styles.thumbnailContainer,
              !formData.thumbnail && styles.thumbnailEmpty
            ]} 
            onPress={() => setShowImagePicker(true)}
            activeOpacity={0.7}
          >
            {formData.thumbnail ? (
              <Image source={{ uri: formData.thumbnail }} style={styles.thumbnailImage} />
            ) : (
              <>
                <FontAwesome name="camera" size={40} color="#94A3B8" />
                <Text style={styles.thumbnailPlaceholder}>Add course thumbnail</Text>
                <Text style={styles.thumbnailHint}>16:9 aspect ratio recommended</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Course Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Title *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter course title"
              value={formData.title}
              onChangeText={(text) => updateFormField('title', text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Describe your course..."
              value={formData.description}
              onChangeText={(text) => updateFormField('description', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* NEW POSTED BY FIELD */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Posted By (Company)</Text>
            <TextInput
              style={[styles.textInput, styles.postedByInput]}
              placeholder="Your company name"
              value={formData.postedBy}
              onChangeText={(text) => updateFormField('postedBy', text)}
              editable={false} // Can be made readOnly if you want it fixed
            />
            
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Category </Text>
              <View style={styles.categoryPicker}>
                <TouchableOpacity
                  style={[
                    styles.categoryButton,
                    formData.category === 'standard' && styles.categoryActive
                  ]}
                  onPress={() => updateFormField('category', 'standard')}
                >
                  {/* <FontAwesome name="graduation-cap" size={16} color="#64748B" /> */}
                  <Text style={[
                    styles.categoryText,
                    formData.category === 'standard' && styles.categoryTextActive
                  ]}>Standard</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.categoryButton,
                    formData.category === 'premium' && styles.categoryActive
                  ]}
                  onPress={() => updateFormField('category', 'premium')}
                >
                  {/* <FontAwesome name="crown" size={16} color="#FCD34D" /> */}
                  <Text style={[
                    styles.categoryText,
                    formData.category === 'premium' && styles.categoryTextActive
                  ]}>Premium</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              {/* <Text style={styles.inputLabel}>Rating</Text>
              <View style={styles.ratingContainer}>
                {[5, 4, 3, 2, 1].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => updateFormField('rating', star)}
                  >
                    <FontAwesome 
                      name={star <= formData.rating ? "star" : "star-o"} 
                      size={24} 
                      color="#FCD34D" 
                    />
                  </TouchableOpacity>
                ))}
              </View> */}
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Price * (₹)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="999"
                value={formData.price}
                onChangeText={(text) => updateFormField('price', text)}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Duration *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="4 Weeks"
                value={formData.duration}
                onChangeText={(text) => updateFormField('duration', text)}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Instructor</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Your name"
              value={formData.instructor}
              onChangeText={(text) => updateFormField('instructor', text)}
            />
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[
        styles.bottomCta,
        isKeyboardVisible && styles.bottomCtaHidden
      ]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.9}
        >
          {isLoading ? (
            <FontAwesome name="spinner" size={20} color="#fff" />
          ) : (
            <>
              <FontAwesome name="paper-plane" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>
                {isLoading ? 'Publishing...' : 'Publish Course'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Image Picker Modal - SAME AS BEFORE */}
      <Modal
        isVisible={showImagePicker}
        onBackdropPress={() => setShowImagePicker(false)}
        style={styles.modal}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Thumbnail</Text>
          <TouchableOpacity style={styles.modalOption} onPress={pickImage}>
            <FontAwesome name="image" size={24} color="#4F46E5" />
            <Text style={styles.modalOptionText}>Choose from Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalOption} onPress={takePhoto}>
            <FontAwesome name="camera" size={24} color="#4F46E5" />
            <Text style={styles.modalOptionText}>Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.modalCancel}
            onPress={() => setShowImagePicker(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <ToastManager />
    </KeyboardAvoidingView>
  );
}

// Updated Styles - Added new styles for postedBy field
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 150,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },

  // Thumbnail Section - SAME
  thumbnailSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  thumbnailContainer: {
    height: 200,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  thumbnailEmpty: {
    borderStyle: 'dashed',
  },
  thumbnailImage: {
    width: '100%',
    height: 200,
    borderRadius: 18,
  },
  thumbnailPlaceholder: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 12,
    marginBottom: 4,
  },
  thumbnailHint: {
    fontSize: 14,
    color: '#94A3B8',
  },

  // Form Section
  formSection: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  postedByInput: {  // NEW STYLE
    backgroundColor: '#F0F9FF', // Light blue tint to highlight company field
    borderColor: '#3B82F6',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  helperText: {  // NEW HELPER TEXT STYLE
    fontSize: 13,
    color: '#6B7280',
    marginTop: 6,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 20,
  },
  halfWidth: {
    flex: 1,
  },

  // Category Picker - SAME
  categoryPicker: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 4,
     gap: 10,
  },
categoryButton: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 12,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#E2E8F0',
},
  categoryActive: {
    backgroundColor: '#4F46E5',
  },
  categoryText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  categoryTextActive: {
    color: '#fff',
  },

  // Rating - SAME
  ratingContainer: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'flex-start',
  },

  // Bottom CTA - SAME
  bottomCta: {
    position: 'absolute',
    bottom: 26,
    left: 20,
    right: 20,
  },
  bottomCtaHidden: {
    opacity: 0,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },

  // Modal - SAME
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 24,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    flex: 1,
  },
  modalCancel: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
});