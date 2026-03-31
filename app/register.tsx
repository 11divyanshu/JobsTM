 import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';

import {
  FlatList,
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
import ToastManager, { Toast } from 'toastify-react-native';
import { Themestyle } from '../constants/theme';
import { auth } from '../firebaseConfig';
import { registerAccount } from '../service/apis';
import DateTimePicker from '@react-native-community/datetimepicker';
const innerLogo = require('../assets/innerlogo.png');

// Predefined skills list
const availableSkills = [
  'React',
  'Node.js',
  'UI/UX',
  'Flutter',
  'MongoDB',
  'Express.js',
  'MySQL',
  'Python',
  'Java',
  'C++',
  'HTML/CSS',
  'TypeScript',
];

export default function ModalScreen() {
  const router = useRouter();

  const [pageState, setPageState] = useState(0);

  // Basic
  const [firstname, setFirstName] = useState('');
  const [lastname, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const genderOptions = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' },
  ];
const [showDatePicker, setShowDatePicker] = useState(false);
const [date, setDate] = useState(new Date());
  // Education
  const [degree, setDegree] = useState('');
  const [college, setCollege] = useState('');
  const [durationFrom, setDurationFrom] = useState('');
  const [durationTo, setDurationTo] = useState('');
  const [semester, setSemester] = useState('');
  const [cgpa, setCgpa] = useState('');

  const semesterOptions = Array.from({ length: 8 }, (_, i) => ({
    label: `${i + 1}`,
    value: `${i + 1}`,
  }));

  // Skills
  const [selectedSkills, setSelectedSkills] = useState([]);

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) => {
      if (prev.includes(skill)) {
        return prev.filter((s) => s !== skill);
      }
      return [...prev, skill];
    });
  };

  // Password
  const [password, setPassword] = useState('');
  const [repassword, setRePassword] = useState('');

  const validateEmail = (eml) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eml);

  const nextStep = () => {
    if (pageState === 0) {
      if (
        !firstname ||
        !lastname ||
        !email ||
        !validateEmail(email) ||
        !mobile ||
        !dob ||
        !gender
      ) {
        return Toast.show({
          type: 'error',
          text1: 'Fill all basic details correctly',
        });
      }
    }

    if (pageState === 1) {
      if (!degree || !college || !durationFrom || !durationTo || !semester || !cgpa) {
        return Toast.show({
          type: 'error',
          text1: 'Fill education details',
        });
      }
    }

    if (pageState === 2) {
      if (selectedSkills.length === 0) {
        return Toast.show({
          type: 'error',
          text1: 'Add at least one skill',
        });
      }
    }

    setPageState(pageState + 1);
  };

const register = async () => {
  if (!password || !repassword) {
    return Toast.show({ type: 'error', text1: 'Enter password' });
  }
  if (password !== repassword) {
    return Toast.show({ type: 'error', text1: 'Password mismatch' });
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log("User created:", userCredential.user.uid);
const uid = userCredential.user.uid;

    const resp = await registerAccount({
      fields: [
        'firstname','lastname','email','mobile','dob','gender',
        'degree','college','duration','semester','cgpa',
        'skills','uid','usertype'
      ],
      inserts: {
        firstname,
        lastname,
        email,
        mobile,
        dob,
        gender,
        degree,
        college,
        duration: `${durationFrom} → ${durationTo}`,
        semester,
        cgpa,
        skills: selectedSkills.join(', '),
        uid: userCredential.user.uid,
        usertype: 'user',
      },
    });

    if (resp.status === 200) {
      Toast.show({
        type: 'success',
        text1: 'Registration Successful',
        onHide: () => router.replace('/authenticator'),
      });
    } else {
      Toast.show({ type: 'error', text1: 'Something went wrong' });
    }
  } catch (error) {
    console.error("Registration Error:", error);
    Toast.show({ type: 'error', text1: error.message });
  }
};

  const renderProgress = () => (
    <View style={styles.progressContainer}>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={[styles.step, pageState >= i && styles.activeStep]}
        />
      ))}
    </View>
  );

  const renderGenderPicker = () => (
    <View>
      <Text style={styles.label}>Gender</Text>
      <View style={styles.pickerRow}>
        {genderOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.pickerOption,
              gender === opt.value && styles.pickerOptionSelected,
            ]}
            onPress={() => setGender(opt.value)}
          >
            <Text
              style={[
                styles.pickerLabel,
                gender === opt.value && styles.pickerLabelSelected,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSemesterPicker = () => (
    <View>
      <Text style={styles.label}>Current Semester</Text>
      <View style={styles.pickerRow}>
        {semesterOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.pickerOption,
              semester === opt.value && styles.pickerOptionSelected,
            ]}
            onPress={() => setSemester(opt.value)}
          >
            <Text
              style={[
                styles.pickerLabel,
                semester === opt.value && styles.pickerLabelSelected,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSkillsSection = () => (
    <View>
      <Text style={styles.label}>Skills</Text>

      <FlatList
        data={availableSkills}
        numColumns={2}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.skillChip,
              selectedSkills.includes(item) && styles.skillChipActive,
            ]}
            onPress={() => toggleSkill(item)}
          >
            <Text
              style={[
                styles.skillChipText,
                selectedSkills.includes(item) && styles.skillChipTextActive,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.skillsGrid}
        showsVerticalScrollIndicator={false}
          scrollEnabled={false}
      />
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#fff' }}
      contentContainerStyle={styles.scrollContainer}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          onPress={() => {
            if (pageState === 0) {
              router.back();
            } else {
              setPageState(pageState - 1);
            }
          }}
        >
          <FontAwesome name="chevron-left" size={24} />
        </TouchableOpacity>

        <Image source={innerLogo} style={styles.logo} />
        {renderProgress()}

        {/* STEP 1 */}
        {pageState === 0 && (
          <>
            <Text style={Themestyle.heading}>Basic Info</Text>

            <TextInput
              style={styles.input}
              placeholder="First Name"
              value={firstname}
              onChangeText={setFirstName}
              autoCapitalize="words"
              returnKeyType="next"
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name"
              value={lastname}
              onChangeText={setLastName}
              autoCapitalize="words"
              returnKeyType="next"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
            <TextInput
              style={styles.input}
              placeholder="Mobile"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
              returnKeyType="next"
            />
          <View>
  <Text style={styles.label}>Date of Birth</Text>

  <TouchableOpacity
    style={styles.input}
    onPress={() => setShowDatePicker(true)}
  >
    <Text style={{ color: dob ? '#000' : '#999' }}>
      {dob ? dob : 'Select DOB'}
    </Text>
  </TouchableOpacity>

  {showDatePicker && (
    <DateTimePicker
      value={date}
      mode="date"
      display="default"
      maximumDate={new Date()} // prevents future dates
      onChange={(event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
          setDate(selectedDate);

          const formattedDate = `${selectedDate
            .getDate()
            .toString()
            .padStart(2, '0')}/${(selectedDate.getMonth() + 1)
            .toString()
            .padStart(2, '0')}/${selectedDate.getFullYear()}`;

          setDob(formattedDate);
        }
      }}
    />
  )}
</View>
            {renderGenderPicker()}
          </>
        )}

        {/* STEP 2 */}
        {pageState === 1 && (
          <>
            <Text style={Themestyle.heading}>Education</Text>

            <TextInput
              style={styles.input}
              placeholder="Degree"
              value={degree}
              onChangeText={setDegree}
              autoCapitalize="sentences"
              returnKeyType="next"
            />
            <TextInput
              style={styles.input}
              placeholder="College"
              value={college}
              onChangeText={setCollege}
              autoCapitalize="sentences"
              returnKeyType="next"
            />

            <View style={styles.durationRow}>
              <View style={styles.halfInput}>
                <Text style={styles.labelSmall}>From</Text>
                <TextInput
                  style={styles.input}
                  placeholder="MM/YYYY"
                  value={durationFrom}
                  onChangeText={setDurationFrom}
                  maxLength={7}
                  keyboardType="default"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.labelSmall}>To</Text>
                <TextInput
                  style={styles.input}
                  placeholder="MM/YYYY"
                  value={durationTo}
                  onChangeText={setDurationTo}
                  maxLength={7}
                  keyboardType="default"
                />
              </View>
            </View>

            {renderSemesterPicker()}

            <TextInput
              style={styles.input}
              placeholder="Last Semester CGPA"
              value={cgpa}
              onChangeText={setCgpa}
              keyboardType="decimal-pad"
              maxLength={4}
              returnKeyType="next"
            />
          </>
        )}

        {/* STEP 3 */}
        {pageState === 2 && (
          <>
            <Text style={Themestyle.heading}>Skills</Text>
            {renderSkillsSection()}
          </>
        )}

        {/* STEP 4 */}
        {pageState === 3 && (
          <>
            <Text style={Themestyle.heading}>Security</Text>

            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="done"
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              value={repassword}
              onChangeText={setRePassword}
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="done"
            />
          </>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={pageState === 3 ? register : nextStep}
        >
          <Text style={styles.buttonText}>
            {pageState === 3 ? 'Register' : 'Next'}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
      <ToastManager />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 40,
  },
  container: {
    padding: 20,
    paddingTop: 50,
  },
  logo: {
    height: 26,
    width: 110,
    marginVertical: 20,
  },

  // Inputs
  input: {
    borderWidth: 1.2,
    borderColor: '#ddd',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  label: {
    marginTop: 12,
    marginBottom: 4,
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
  },
  labelSmall: {
    fontSize: 12,
    color: '#777',
  },

  // Gender and semester “picker”
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  pickerOption: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  pickerOptionSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  pickerLabel: {
    fontSize: 14,
    color: '#555',
  },
  pickerLabelSelected: {
    color: '#fff',
  },

  // Duration row (from → to)
  durationRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  halfInput: {
    flex: 1,
  },

  // Skills
  skillsGrid: {
    gap: 6,
    marginTop: 8,
  },
  skillChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    margin: 3,
    backgroundColor: '#fafafa',
  },
  skillChipActive: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  skillChipText: {
    fontSize: 13,
    color: '#555',
  },
  skillChipTextActive: {
    color: '#fff',
  },

  // Button
  button: {
    backgroundColor: '#007BFF',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Progress
  progressContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 6,
  },
  step: {
    flex: 1,
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 10,
  },
  activeStep: {
    backgroundColor: '#007BFF',
  },
});
