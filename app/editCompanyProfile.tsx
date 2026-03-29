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
import { updateProfile } from '../service/apis';

const innerLogo = require('@/assets/innerlogo.png');

// Helper function to validate URL
const isValidUrl = (url) => {
  if (!url) return true; // Empty is okay (optional field)
  const pattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
  return pattern.test(url);
};

export default function EditCompanyProfileScreen() {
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
        
        setUserData({
          companyname: data.companyname || '',
          email: data.email || '',
          mobile: data.mobile || '',
          registration: data.registration || '',
          website: data.website || '',
          industry: data.industry || '',
          companySize: data.companySize || '',
          address: data.address || '',
          about: data.about || '',
          avatar: data.avatar || '',
          usertype: data.usertype || 'company',
          id: data.id || '',
          uid: data.uid || '',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'No Data',
          text2: 'No company data found in storage',
        });
      }
    } catch (error) {
      console.log('Error fetching company data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load company profile',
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
        text2: 'Company logo updated locally',
      });
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    if (!userData.companyname || !userData.companyname.trim()) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Company name is required' });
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
    if (userData.website && !isValidUrl(userData.website.trim())) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Invalid website URL' });
      return false;
    }
    if (!userData.industry || !userData.industry.trim()) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Industry is required' });
      return false;
    }
    return true;
  };

  const getChangedFields = () => {
    if (!originalData) return {};
    
    const changes = {};
    
    const fieldsToCheck = [
      'companyname', 'email', 'mobile', 'registration', 
      'website', 'industry', 'companySize', 'address', 
      'about', 'avatar'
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
      Toast.show({ type: 'error', text1: 'Error', text2: 'No company data found' });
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

    // Debug: Log the changes before API call
    console.log('Changed fields:', changedFields);
    console.log('Original data ID:', originalData.id, 'UID:', originalData.uid);

    const recordId = originalData.id || originalData.uid;

    if (!recordId) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Company ID not found. Please login again.',
      });
      return;
    }

    // Filter out invalid fields
    const validFields = ['companyname', 'email', 'mobile', 'registration', 
                         'website', 'industry', 'companySize', 'address', 'about', 'avatar'];
    
    const filteredChanges = {};
    const filteredFieldNames = [];
    
    Object.keys(changedFields).forEach(key => {
      if (validFields.includes(key)) {
        filteredChanges[key] = changedFields[key];
        filteredFieldNames.push(key);
      } else {
        console.log(`Skipping invalid field: ${key}`);
      }
    });

    if (Object.keys(filteredChanges).length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No valid fields to update',
      });
      return;
    }

    setLoading(true);
    try {
      const apiPayload = {
        fields: filteredFieldNames,
        conditions: [
          {
            condition: 'id',
            value: recordId,
            type: 'equal',
          },
        ],
        updates: {
          ...filteredChanges,
    
        },
      };

      // Debug: Log the API payload
      console.log('API Payload:', JSON.stringify(apiPayload, null, 2));

      const response = await updateProfile(apiPayload);

      console.log('API Response:', response.data);

      if (response.status === 200 || response.status === 201) {
        const updatedData = {
          ...originalData,
          ...filteredChanges,
          updated_at: new Date().toISOString(),
        };
        
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedData));
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Company profile updated successfully',
          onHide: () => {
            router.back();
          },
        });
      } else {
        throw new Error(response.data?.message || 'API call failed');
      }
    } catch (error) {
      console.log('Error updating company profile:', error);
      console.log('Error response:', error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Failed to update company profile';
      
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
        <Text style={{ marginTop: 12, color: '#666', fontSize: 14 }}>Loading company profile...</Text>
      </SafeAreaView>
    );
  }

  if (!userData.companyname && !originalData) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="business-outline" size={64} color="#ccc" />
        <Text style={{ color: '#666', fontSize: 15, marginTop: 12 }}>No Company Data Found</Text>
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel}>
            <FontAwesome name="angle-left" size={32} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Company Profile</Text>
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
          {/* Company Logo */}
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
                  <Text style={styles.imageText}>Change Logo</Text>
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.imageHint}>Tap to change company logo</Text>
          </View>

          {/* Company */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Company</Text>
            <View style={styles.form}>
              <InputField
                label="Company Name *"
                value={userData.companyname || ''}
                onChangeText={(text) => setUserData({ ...userData, companyname: text })}
                placeholder="Enter company name"
                icon="business-outline"
              />
              <InputField
                label="Email *"
                value={userData.email || ''}
                onChangeText={(text) => setUserData({ ...userData, email: text })}
                placeholder="Enter company email"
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
                label="Registration No"
                value={userData.registration || ''}
                onChangeText={(text) => setUserData({ ...userData, registration: text })}
                placeholder="Enter registration number"
                icon="document-text-outline"
              />
              <InputField
                label="Website"
                value={userData.website || ''}
                onChangeText={(text) => setUserData({ ...userData, website: text })}
                placeholder="e.g., www.company.com"
                icon="globe-outline"
                autoCapitalize="none"
              />
              <InputField
                label="Industry *"
                value={userData.industry || ''}
                onChangeText={(text) => setUserData({ ...userData, industry: text })}
                placeholder="e.g., Technology, Healthcare"
                icon="briefcase-outline"
              />
              <InputField
                label="Company Size"
                value={userData.companySize || ''}
                onChangeText={(text) => setUserData({ ...userData, companySize: text })}
                placeholder="e.g., 10-50 employees"
                icon="people-outline"
              />
            </View>
          </View>

          {/* Address & About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address & About</Text>
            <View style={styles.form}>
              <TextArea
                label="Office Address"
                value={userData.address || ''}
                onChangeText={(text) => setUserData({ ...userData, address: text })}
                placeholder="Enter full office address"
                icon="location-outline"
                rows={3}
              />
              <TextArea
                label="About Company"
                value={userData.about || ''}
                onChangeText={(text) => setUserData({ ...userData, about: text })}
                placeholder="Tell us about your company..."
                icon="information-circle-outline"
                rows={4}
              />
            </View>
          </View>

          {/* Save Button */}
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

// Reusable Input Field Component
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

// Reusable TextArea Component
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