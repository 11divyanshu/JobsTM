import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useState } from 'react';
import { createReward } from '@/service/apis';
import {Toast} from 'toastify-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
export default function CreateRewardScreen() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [logo, setLogo] = useState('');
  const [description, setDescription] = useState('');
const [loading, setLoading] = useState(false);
const [userData, setUserData] = useState<any>(null);

useEffect(() => {
  const getUser = async () => {
    try {
      const data = await AsyncStorage.getItem('user_data');
      if (data) {
        const parsed = JSON.parse(data);
        setUserData(parsed);
         setCompany(parsed?.companyname);
      }
    } catch (err) {
      console.log(err);
    }
  };

  getUser();
}, []);

  const handleSubmit = async () => {
  if (!title || !company) {
    Toast.error("Please fill all required fields");
    return;
  }

  try {
    setLoading(true);

    const payload = {
  fields: ["title", "company", "company_id", "logo", "description"],
  inserts: {
    title,
    company: company || userData?.companyname,
    company_id: userData?.id,
    logo,
    description,
  },
};

    const res = await createReward(payload);

   if (res?.data) {
  Toast.success("Reward created successfully");
  router.back();
} else {
  Toast.error("Something went wrong");
}

  } catch (error) {
    console.log(error);
    Toast.error("Server error");
  } finally {
    setLoading(false);
  }
};

  return (
    <View style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="angle-left" size={28} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Reward</Text>

        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.form}>

          {/* Reward Title */}
          <Text style={styles.label}>Reward Title *</Text>
          <TextInput
            placeholder="Enter reward title"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />

          {/* Company Name */}
          <Text style={styles.label}>Company Name *</Text>
          <TextInput
            placeholder="Enter company name"
            style={styles.input}
            value={company}
            onChangeText={setCompany}
          />

          {/* Logo URL */}
          <Text style={styles.label}>Company Logo URL</Text>
          <TextInput
            placeholder="Paste logo URL"
            style={styles.input}
            value={logo}
            onChangeText={setLogo}
          />

          {/* Logo Preview */}
          {logo ? (
            <Image source={{ uri: logo }} style={styles.preview} />
          ) : null}

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            placeholder="Enter reward details..."
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {/* Submit Button */}
          <TouchableOpacity
  style={styles.submitBtn}
  onPress={handleSubmit}
  disabled={loading}
>
  <FontAwesome name="check" size={18} color="#fff" />
  <Text style={styles.submitText}>
    {loading ? "Creating..." : "Create Reward"}
  </Text>
</TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 30,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  form: {
    padding: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 6,
    marginTop: 14,
  },

  input: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
  },

  textArea: {
    height: 100,
    textAlignVertical: "top",
  },

  preview: {
    height: 80,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 10,
  },

  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0F172A",
    padding: 14,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },

  submitText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});