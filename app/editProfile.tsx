import { auth } from '@/firebaseConfig';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import ToastManager, { Toast } from 'toastify-react-native';
import * as ImagePicker from 'expo-image-picker';
import {updateProfile} from '../service/apis'

const innerLogo = require('@/assets/innerlogo.png');

// API Function
 

// Helper function to safely parse date
const safeParseDate = (dateString) => {
  if (!dateString) return '';
  
  try {
    // Check if it's already in ISO format (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      const year = date.getFullYear();
      if (year < 1900 || year > 2100) return '';
      return dateString;
    }
    
    // Check if it's in DD/MM/YYYY or MM/DD/YYYY format (with / separator)
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString)) {
      const parts = dateString.split('/');
      
      // DD/MM/YYYY format (Indian format)
      if (parts.length === 3) {
        let day = parseInt(parts[0], 10);
        let month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);
        
        // If day > 12, it must be DD/MM/YYYY format
        if (day > 12) {
          // DD/MM/YYYY - swap day and month interpretation
          day = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
        } 
        // If month > 12, also DD/MM/YYYY
        else if (month > 12) {
          day = parseInt(parts[1], 10);
          month = parseInt(parts[0], 10);
        }
        // Ambiguous case (both <= 12), assume DD/MM/YYYY for Indian context
        else {
          // Keep as DD/MM/YYYY (Indian format)
          day = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
        }
        
        // Validate date parts
        if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2100) {
          console.log('Invalid date parts:', dateString);
          return '';
        }
        
        // Create date with year-month-day (ISO format)
        const date = new Date(year, month - 1, day);
        
        if (isNaN(date.getTime())) {
          console.log('Invalid date value:', dateString);
          return '';
        }
        
        // Return in YYYY-MM-DD format
        return date.toISOString().split('T')[0];
      }
    }
    
    // Try standard Date parsing for other formats
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.log('Invalid date value:', dateString);
      return '';
    }
    
    const year = date.getFullYear();
    if (year < 1900 || year > 2100) {
      console.log('Date out of bounds:', dateString, 'Year:', year);
      return '';
    }
    
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.log('Error parsing date:', dateString, error);
    return '';
  }
};


export default function EditProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [userData, setUserData] = useState({});
  const [originalData, setOriginalData] = useState(null);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      setLoading(true);
      const jsonValue = await AsyncStorage.getItem('user_data');
      const data = jsonValue != null ? JSON.parse(jsonValue) : null;
      
      if (data) {
        setOriginalData(data);
        
        // Safe date parsing for DOB
        const safeDob = safeParseDate(data.dob);
        
        setUserData({
          firstname: data.firstname || '',
          lastname: data.lastname || '',
          email: data.email || '',
          mobile: data.mobile || '',
          contact: data.contact || '',
          dob: safeDob,
          gender: data.gender || '',
          degree: data.degree || '',
          college: data.college || '',
          duration: data.duration || '',
          semester: data.semester || '',
          cgpa: data.cgpa || '',
          skills: data.skills || '',
          address: data.address || '',
          about: data.about || '',
          avatar: data.avatar || '',
          usertype: data.usertype || 'student',
          id: data.id || '',
          uid: data.uid || '',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'No Data',
          text2: 'No user data found in storage',
        });
      }
    } catch (error) {
      console.log('Error fetching user data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load profile data',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Toast.show({
        type: 'error',
        text1: 'Permission Required',
        text2: 'Please allow access to your photos',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setUploadingImage(true);
      setUserData({
        ...userData,
        avatar: result.assets[0].uri,
      });
      Toast.show({
        type: 'success',
        text1: 'Image Selected',
        text2: 'Profile picture updated locally',
      });
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    if (!userData.firstname || !userData.firstname.trim()) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'First name is required' });
      return false;
    }
    if (!userData.lastname || !userData.lastname.trim()) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Last name is required' });
      return false;
    }
    if (!userData.email || !userData.email.trim()) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Email is required' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email.trim())) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Invalid email format' });
      return false;
    }
    if (userData.mobile && !/^[0-9]{10}$/.test(userData.mobile.trim())) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Mobile number must be 10 digits' });
      return false;
    }
    if (userData.cgpa && (parseFloat(userData.cgpa) < 0 || parseFloat(userData.cgpa) > 10)) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'CGPA must be between 0 and 10' });
      return false;
    }
    return true;
  };

  const getChangedFields = () => {
    if (!originalData) return {};
    
    const changes = {};
    
    const fieldsToCheck = [
      'firstname', 'lastname', 'email', 'mobile', 'contact', 
      'dob', 'gender', 'degree', 'college', 'duration', 
      'semester', 'cgpa', 'skills', 'address', 'about', 'avatar'
    ];

    fieldsToCheck.forEach((key) => {
      const currentValue = userData[key] || '';
      const originalValue = originalData[key] || '';
      
      if (currentValue !== originalValue) {
        changes[key] = currentValue;
      }
    });

    return changes;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    if (!originalData) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No user data found' });
      return;
    }

    const changedFields = getChangedFields();

    if (Object.keys(changedFields).length === 0) {
      Toast.show({
        type: 'info',
        text1: 'No Changes',
        text2: 'You haven\'t modified any fields',
        onHide: () => router.back(),
      });
      return;
    }

    setLoading(true);
    try {
        const formattedDob = safeParseDate(userData.dob);
      const apiPayload = {
        fields: Object.keys(changedFields),
        conditions: [
          {
            condition: 'id',
            value: originalData.id,
            type: 'equal',
          },
        ],
        updates: {
          ...changedFields,
           dob: formattedDob,
        },
      };

      const response = await updateProfile(apiPayload);

      if (response.status === 200 || response.status === 201) {
        const updatedData = {
          ...originalData,
          ...changedFields,
          updated_at: new Date().toISOString(),

        };
        
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedData));
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Profile updated successfully',
          onHide: () => {
            router.back();
          },
        });
      } else {
        throw new Error('API call failed');
      }
    } catch (error) {
      console.log('Error updating profile:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Edit',
      'Are you sure you want to discard your changes?',
      [
        { text: 'Continue Editing', style: 'cancel' },
        { 
          text: 'Discard Changes', 
          style: 'destructive',
          onPress: () => router.back()
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={{ marginTop: 12, color: '#666', fontSize: 14 }}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  if (!userData.firstname && !originalData) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="person-outline" size={64} color="#ccc" />
        <Text style={{ color: '#666', fontSize: 15, marginTop: 12 }}>No User Data Found</Text>
        <TouchableOpacity 
          style={{ marginTop: 16, backgroundColor: '#007BFF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
          onPress={() => router.push('/welcome')}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>Go to Login</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <StatusBar barStyle="dark-content" />
      <ToastManager />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel}>
            <FontAwesome name="angle-left" size={32} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color="#007BFF" />
            ) : (
              <Ionicons name="checkmark-circle" size={28} color="#28a745" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#007BFF']}
              tintColor="#007BFF"
            />
          }
        >
          <View style={styles.profileSection}>
            <TouchableOpacity onPress={pickImage} style={styles.imageWrapper} disabled={uploadingImage}>
              {userData.avatar ? (
                <Image source={{ uri: userData.avatar }} style={styles.avatar} resizeMode="cover" />
              ) : (
                <Image source={innerLogo} style={styles.avatar} resizeMode="cover" />
              )}
              {uploadingImage && (
                <View style={styles.imageOverlay}>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.imageText}>Uploading...</Text>
                </View>
              )}
              {!uploadingImage && (
                <View style={styles.imageOverlay}>
                  <Ionicons name="camera" size={24} color="#fff" />
                  <Text style={styles.imageText}>Change Photo</Text>
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.imageHint}>Tap to change profile picture</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <View style={styles.form}>
              <InputField
                label="First Name *"
                value={userData.firstname || ''}
                onChangeText={(text) => setUserData({ ...userData, firstname: text })}
                placeholder="Enter first name"
                icon="person-outline"
              />
              <InputField
                label="Last Name *"
                value={userData.lastname || ''}
                onChangeText={(text) => setUserData({ ...userData, lastname: text })}
                placeholder="Enter last name"
                icon="person-outline"
              />
              <InputField
                label="Email *"
                value={userData.email || ''}
                onChangeText={(text) => setUserData({ ...userData, email: text })}
                placeholder="Enter email"
                icon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <InputField
                label="Mobile"
                value={userData.mobile || ''}
                onChangeText={(text) => setUserData({ ...userData, mobile: text })}
                placeholder="Enter mobile number"
                icon="call-outline"
                keyboardType="phone-pad"
              />
              <InputField
                label="Contact Number"
                value={userData.contact || ''}
                onChangeText={(text) => setUserData({ ...userData, contact: text })}
                placeholder="Enter contact number (alternative)"
                icon="call-outline"
                keyboardType="phone-pad"
              />
              <InputField
                label="Date of Birth"
                value={userData.dob || ''}
                onChangeText={(text) => setUserData({ ...userData, dob: text })}
                placeholder="YYYY-MM-DD"
                icon="calendar-outline"
                onFocus={() => {
                  Alert.alert('Date of Birth', 'Enter date in YYYY-MM-DD format');
                }}
              />
              <InputField
                label="Gender"
                value={userData.gender || ''}
                onChangeText={(text) => setUserData({ ...userData, gender: text })}
                placeholder="Male/Female/Other"
                icon="male-outline"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education Details</Text>
            <View style={styles.form}>
              <InputField
                label="Degree"
                value={userData.degree || ''}
                onChangeText={(text) => setUserData({ ...userData, degree: text })}
                placeholder="e.g., B.Tech in Computer Science"
                icon="school-outline"
              />
              <InputField
                label="College"
                value={userData.college || ''}
                onChangeText={(text) => setUserData({ ...userData, college: text })}
                placeholder="Enter college name"
                icon="business-outline"
              />
              <InputField
                label="Duration"
                value={userData.duration || ''}
                onChangeText={(text) => setUserData({ ...userData, duration: text })}
                placeholder="e.g., 4 years"
                icon="time-outline"
              />
              <InputField
                label="Semester"
                value={userData.semester || ''}
                onChangeText={(text) => setUserData({ ...userData, semester: text })}
                placeholder="e.g., 6"
                icon="list-outline"
                keyboardType="numeric"
              />
              <InputField
                label="CGPA"
                value={userData.cgpa || ''}
                onChangeText={(text) => setUserData({ ...userData, cgpa: text })}
                placeholder="e.g., 8.5"
                icon="star-outline"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills & About</Text>
            <View style={styles.form}>
              <InputField
                label="Skills"
                value={userData.skills || ''}
                onChangeText={(text) => setUserData({ ...userData, skills: text })}
                placeholder="e.g., JavaScript, React, Node.js (comma separated)"
                icon="code-outline"
              />
              <TextArea
                label="About Me"
                value={userData.about || ''}
                onChangeText={(text) => setUserData({ ...userData, about: text })}
                placeholder="Tell us about yourself..."
                icon="information-circle-outline"
                rows={4}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address</Text>
            <View style={styles.form}>
              <TextArea
                label="Full Address"
                value={userData.address || ''}
                onChangeText={(text) => setUserData({ ...userData, address: text })}
                placeholder="Enter your full address"
                icon="location-outline"
                rows={3}
              />
            </View>
          </View>

          <View style={styles.buttonSection}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 30 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const InputField = ({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  icon, 
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}) => (
  <View style={styles.inputWrapper}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputContainer}>
      <Ionicons name={icon} size={18} color="#007BFF" style={styles.inputIcon} />
      <TextInput
        style={styles.input}
        value={value || ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  </View>
);

const TextArea = ({ label, value, onChangeText, placeholder, icon, rows = 3 }) => (
  <View style={styles.inputWrapper}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputContainer}>
      <Ionicons name={icon} size={18} color="#007BFF" style={styles.inputIcon} />
      <TextInput
        style={[styles.input, styles.textArea, { height: rows * 30 }]}
        value={value || ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  imageWrapper: {
    position: 'relative',
    width: 110,
    height: 110,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#E8F4FF',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 123, 255, 0.7)',
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  imageHint: {
    fontSize: 12,
    color: '#888',
    marginTop: 12,
  },
  section: {
    margin: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputWrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    fontSize: 15,
    color: '#333',
  },
  textArea: {
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  buttonSection: {
    margin: 16,
    marginTop: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007BFF',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: '#6c757d',
    fontSize: 15,
    fontWeight: '600',
  },
});