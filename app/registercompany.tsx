import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ToastManager, { Toast } from 'toastify-react-native';
import { Themestyle } from '../constants/theme';
import { auth } from '../firebaseConfig';
import { registerAccount } from '../service/apis';

const innerLogo = require('../assets/innerlogo.png');

const steps = [
  { id: 0, title: 'Company Details', subtitle: 'Enter basic company information' },
  { id: 1, title: 'Contact Info', subtitle: 'Add contact details' },
  { id: 2, title: 'Business Info', subtitle: 'Company profile details' },
  { id: 3, title: 'Security', subtitle: 'Create your account' }
];

export default function ModalScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    companyname: '',
    registration: '',
    email: '',
    mobile: '',
    website: '',
    industry: '',
    companySize: '',
    address: '',
    contact: '',
    about: '',
    password: '',
    repassword: ''
  });

  const router = useRouter();

  function validateEmail(eml) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(eml);
  }

  function validateMobile(mobile) {
    return /^\d{10}$/.test(mobile);
  }

  const validateStep = () => {
    const stepData = Object.entries(formData)
      .filter(([key]) => {
        const stepFields = {
          0: ['companyname', 'registration'],
          1: ['email', 'mobile', 'website'],
          2: ['industry', 'companySize', 'address', 'contact'],
          3: ['password', 'repassword']
        };
        return stepFields[currentStep]?.includes(key);
      })
      .map(([key, value]) => ({ key, value }));

    const requiredEmpty = stepData.filter(({ value }) => value.trim() === '');
    if (requiredEmpty.length > 0) {
      Toast.show({
        type: 'error',
        text1: 'Please fill all required fields',
        position: 'bottom',
        autoHide: true,
      });
      return false;
    }

    if (currentStep === 1) {
      if (!validateEmail(formData.email)) {
        Toast.show({
          type: 'error',
          text1: 'Please enter a valid email',
          position: 'bottom',
          autoHide: true,
        });
        return false;
      }
      if (!validateMobile(formData.mobile)) {
        Toast.show({
          type: 'error',
          text1: 'Please enter a valid 10-digit mobile number',
          position: 'bottom',
          autoHide: true,
        });
        return false;
      }
    }

    if (currentStep === 3) {
      if (formData.password.length < 6) {
        Toast.show({
          type: 'error',
          text1: 'Password must be at least 6 characters',
          position: 'bottom',
          autoHide: true,
        });
        return false;
      }
      if (formData.password !== formData.repassword) {
        Toast.show({
          type: 'error',
          text1: 'Passwords do not match',
          position: 'bottom',
          autoHide: true,
        });
        return false;
      }
    }

    return true;
  };

  const handleNext = async () => {
    if (!validateStep()) return;

    if (currentStep === 3) {
      // Final registration
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        
        const resp = await registerAccount({
          fields: ['companyname', 'registration', 'email', 'mobile', 'website', 'industry', 'companySize', 'address', 'contact', 'about', 'uid', 'usertype'],
          inserts: {
            companyname: formData.companyname,
            registration: formData.registration,
            email: formData.email,
            mobile: formData.mobile,
            website: formData.website,
            industry: formData.industry,
            companySize: formData.companySize,
            address: formData.address,
            contact: formData.contact,
            about: formData.about,
            uid: userCredential.user.uid,
            usertype: 'company'
          }
        });

        if (resp.status === 200) {
          Toast.show({
            type: 'success',
            text1: 'Registration Successful!',
            position: 'bottom',
            autoHide: true,
            onHide: () => router.replace('/authenticator')
          });
        } else {
          throw new Error('Registration failed');
        }
      } catch (error) {
        console.log('Registration error:', error);
        if (error.code === 'auth/email-already-in-use') {
          Toast.show({
            type: 'error',
            text1: 'Email already in use',
            text2: 'Try another email or login',
            position: 'bottom',
            autoHide: true,
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Registration failed',
            text2: 'Please try again',
            position: 'bottom',
            autoHide: true,
          });
        }
      }
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const currentStepConfig = steps[currentStep];
  const stepFields = {
    0: [
      { key: 'companyname', label: 'Company Name *', placeholder: 'Official registered company name' },
      { key: 'registration', label: 'Registration No. *', placeholder: 'Company registration number' }
    ],
    1: [
      { key: 'email', label: 'Email ID *', placeholder: 'company@example.com', keyboardType: 'email-address' },
      { key: 'mobile', label: 'Mobile No. *', placeholder: '10 digit mobile number', keyboardType: 'phone-pad' },
      { key: 'website', label: 'Website', placeholder: 'https://company.com' }
    ],
    2: [
      { key: 'industry', label: 'Industry *', placeholder: 'IT, Finance, Core, etc.' },
      { key: 'companySize', label: 'Company Size *', placeholder: 'Startup/SME/MNC' },
      { key: 'address', label: 'Head Office Address *', placeholder: 'Full office address', multiline: true },
      { key: 'contact', label: 'Contact Person/Number *', placeholder: 'Name or phone number' }
    ],
    3: [
      { key: 'password', label: 'Password *', placeholder: 'Enter strong password', secureTextEntry: true },
      { key: 'repassword', label: 'Confirm Password *', placeholder: 'Re-enter password', secureTextEntry: true }
    ]
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboardView}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <FontAwesome name="chevron-left" size={24} color="#666" />
          </TouchableOpacity>
          
          <Image source={innerLogo} style={styles.logo} />
          
          <View style={styles.progressContainer}>
  {/* Circles - evenly spaced */}
  {steps.map((step, index) => (
    <View key={step.id} style={[
      styles.progressCircleContainer,
      { left: `${(index / (steps.length - 1)) * 100}%` }
    ]}>
      <View style={[
        styles.progressCircle,
        { backgroundColor: index <= currentStep ? '#136BAB' : '#E0E0E0' }
      ]}>
        <Text style={[
          styles.progressNumber,
          { color: index <= currentStep ? '#fff' : '#999' }
        ]}>
          {index + 1}
        </Text>
      </View>
    </View>
  ))}
  
  {/* Lines - between circles only */}
  {steps.slice(0, -1).map((step, index) => (
    <View key={`line-${step.id}`} style={[
      styles.progressLineFull,
      {
        left: `${(index / (steps.length - 1)) * 100}%`,
        width: `${100 / (steps.length - 1)}%`,
        backgroundColor: index < currentStep ? '#136BAB' : '#E0E0E0'
      }
    ]} />
  ))}
</View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>{currentStepConfig.title}</Text>
          <Text style={styles.subtitle}>{currentStepConfig.subtitle}</Text>

          {/* Form Fields */}
          {stepFields[currentStep].map((field) => (
            <View key={field.key} style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <TextInput
                style={[
                  styles.input,
                  field.multiline && styles.multilineInput
                ]}
                value={formData[field.key]}
                onChangeText={(value) => updateFormData(field.key, value)}
                placeholder={field.placeholder}
                keyboardType={field.keyboardType}
                secureTextEntry={field.secureTextEntry}
                multiline={field.multiline}
                numberOfLines={field.multiline ? 3 : 1}
              />
            </View>
          ))}

          {/* About field - only show on step 2 */}
          {currentStep === 2 && (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>About Company</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                value={formData.about}
                onChangeText={(value) => updateFormData('about', value)}
                placeholder="Brief description about your company..."
                multiline
                numberOfLines={4}
              />
            </View>
          )}

          {/* Action Button */}
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>
              {currentStep === 3 ? 'Complete Registration' : 'Continue'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            * Required fields
          </Text>
        </View>
      </KeyboardAvoidingView>
      <ToastManager />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 8,
    marginBottom: 16,
  },
  logo: {
    height: 28,
    width: 120,
    alignSelf: 'center',
    marginBottom: 24,
  },
 progressContainer: {
  position: 'relative',
  height: 40,
  width: '100%',
   paddingHorizontal: 20, 
  // Lines render first, circles on top automatically
},
progressCircleContainer: {
  position: 'absolute',
  top: 1,  // Aligns circle center with line center (16px radius + 4px offset)
  width: 32,
  height: 32,
  alignItems: 'center',
   zIndex: 10
},
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
  },
 progressCircle: {
  width: 32,
  height: 32,
  borderRadius: 16,
  justifyContent: 'center',
  alignItems: 'center',
},
 progressNumber: {
  fontSize: 14,
  fontWeight: '600',
},
progressLineFull: {
  position: 'absolute',
  top: 15,  // Vertically center lines
  height: 2,
},
  progressLine: {
    flex: 1,
    height: 2,
    marginHorizontal: 12,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  multilineInput: {
    paddingVertical: 16,
    textAlignVertical: 'top',
    height: 100,
  },
  nextButton: {
    backgroundColor: '#136BAB',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  note: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});