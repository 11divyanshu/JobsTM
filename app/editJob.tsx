import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateJob } from '@/service/apis';

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

export default function EditJob() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const [errors, setErrors] = useState({});
  const [touchable, setTouchable] = useState(true);
  const [jobTypeOpen, setJobTypeOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    type: '',
    description: '',
  });

  // Load job data from params
  useEffect(() => {
    if (params?.title) {
      setForm({
        title: params.title || '',
        company: params.company || '',
        location: params.location || '',
        salary: params.salary || '',
        type: params.type || '',
        description: params.description || '',
      });
    }
  }, []);

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    // Job Title
    if (!form.title.trim()) {
      newErrors.title = "Job title is required";
    }

    // Company
    if (!form.company.trim()) {
      newErrors.company = "Company name is required";
    }

    // Location
    if (!form.location.trim()) {
      newErrors.location = "Location is required";
    }

    // Salary
    if (!form.salary.trim()) {
      newErrors.salary = "Salary is required";
    } else if (!/^\d+([.,]?\d+)?(\s*\/?\s*[a-zA-Z₹]*)?$/.test(form.salary.trim())) {
      // Accepts: 50000, 50000/month, ₹50000, 50,000/year
      newErrors.salary = "Enter a valid salary (e.g., 50000, 50000/month, ₹50000)";
    }

    // Job Type
    if (!form.type.trim()) {
      newErrors.type = "Job type is required";
    }

    // Description
    if (!form.description.trim()) {
      newErrors.description = "Description is required";
    } else if (form.description.trim().length < 20) {
      newErrors.description = "Description should be at least 20 characters";
    }

    setErrors(newErrors);

    // Return true if no errors
    return Object.keys(newErrors).length === 0;
  };

  const saveJob = async () => {
    if (!validate()) return;

    setTouchable(false);

    try {
      const payload = {
        fields: ["title", "company", "location", "salary", "job_type", "description"],
        conditions: [
          {
            condition: "company_id",
            value: params?.company_id,
            type: "equal",
          },
        ],
        updates: {
          title: form.title,
          company: form.company,
          location: form.location,
          salary: form.salary,
          job_type: form.type,
          description: form.description,
        },
      };

      const res = await updateJob(payload);

      console.log("update response:", res.data);
Alert.alert("Success", "Job updated successfully!", [
  { text: "OK", onPress: () => router.replace('/') },
]);

    } catch (e) {
      console.log("update error:", e);
      Alert.alert("Error", "Failed to update job.");
    } finally {
      setTouchable(true);
    }
  };

  const deleteJob = async () => {
    Alert.alert(
      "Delete Job",
      "Are you sure you want to delete this job? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setTouchable(false);
            try {
              const storedJobs = await AsyncStorage.getItem("company_jobs");
              let jobs = storedJobs ? JSON.parse(storedJobs) : [];

              const jobId = params?.id;
              if (jobId) {
                jobs = jobs.filter(j => j.id !== jobId);
              } else {
                jobs = jobs.filter(
                  j => !(j.title === form.title && j.company === form.company)
                );
              }

              await AsyncStorage.setItem("company_jobs", JSON.stringify(jobs));
              Alert.alert("Success", "Job deleted successfully.", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (e) {
              Alert.alert("Error", "Failed to delete job.");
              console.log(e);
            } finally {
              setTouchable(true);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} disabled={!touchable}>
          <FontAwesome name="angle-left" size={28} color="#136BAB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Job</Text>
        <TouchableOpacity onPress={saveJob} disabled={!touchable}>
          <Text style={styles.saveHeader}>
            {touchable ? "Save" : "Saving..."}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Text style={styles.pageTitle}>Update Job Details</Text>

            {/* Job Title */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Job Title *</Text>
              <TextInput
                placeholder="e.g. Senior Flutter Developer"
                style={[styles.input, errors.title && styles.inputError]}
                value={form.title}
                onChangeText={(v) => handleChange("title", v)}
                placeholderTextColor="#9AA0A6"
              />
              {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            </View>

            {/* Company */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Company Name *</Text>
              <TextInput
                placeholder="e.g. Acme Technologies"
                style={[styles.input, errors.company && styles.inputError]}
                value={form.company}
                editable={false}
                onChangeText={(v) => handleChange("company", v)}
                placeholderTextColor="#9AA0A6"
              />
              {errors.company && <Text style={styles.errorText}>{errors.company}</Text>}
            </View>

            {/* Location */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location *</Text>
              <TextInput
                placeholder="e.g. Indore, Madhya Pradesh (or Remote)"
                style={[styles.input, errors.location && styles.inputError]}
                value={form.location}
                onChangeText={(v) => handleChange("location", v)}
                placeholderTextColor="#9AA0A6"
              />
              {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
            </View>

            {/* Salary */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Salary (₹) *</Text>
              <TextInput
                placeholder="e.g. 60000/month"
                style={[styles.input, errors.salary && styles.inputError]}
                value={form.salary}
                onChangeText={(v) => handleChange("salary", v)}
                placeholderTextColor="#9AA0A6"
                keyboardType="default" // default allows symbols
              />
              {errors.salary && <Text style={styles.errorText}>{errors.salary}</Text>}
              <Text style={styles.hint}>
                You can enter annual or monthly amount; clarify in description if needed.
              </Text>
            </View>

            {/* Job Type */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Job Type *</Text>
              <TouchableOpacity
                style={[styles.pickerTrigger, errors.type && styles.inputError]}
                onPress={() => setJobTypeOpen(v => !v)}
                activeOpacity={0.7}
                disabled={!touchable}
              >
                <Text style={styles.pickerText}>
                  {form.type || "Select job type"}
                </Text>
                <Ionicons
                  name={jobTypeOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#9AA0A6"
                />
              </TouchableOpacity>

              {jobTypeOpen && (
                <View style={styles.pickerDropdown}>
                  {JOB_TYPES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={styles.pickerItem}
                      onPress={() => {
                        handleChange("type", t);
                        setJobTypeOpen(false);
                      }}
                      disabled={!touchable}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          form.type === t && styles.pickerItemSelected,
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {errors.type && <Text style={styles.errorText}>{errors.type}</Text>}
            </View>

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                placeholder="Describe responsibilities, requirements, and benefits..."
                style={[
                  styles.input,
                  styles.textArea,
                  errors.description && styles.inputError,
                ]}
                multiline
                numberOfLines={6}
                value={form.description}
                onChangeText={(v) => handleChange("description", v)}
                placeholderTextColor="#9AA0A6"
              />
              {errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}
              <Text style={styles.hint}>
                Minimum 20 characters. Include key skills, experience level, and any perks.
              </Text>
            </View>

            {/* Bottom actions: Delete + Save Changes */}
            <View style={styles.bottomActions}>
              {/* <TouchableOpacity
                style={styles.deleteBtn}
                onPress={deleteJob}
                disabled={!touchable}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity> */}
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={saveJob}
                disabled={!touchable}
              >
                <Text style={styles.saveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  saveHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#136BAB",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  container: {
    paddingHorizontal: 16,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 16,
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: "#111827",
  },
  inputError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  hint: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  textArea: {
    height: 120,
    textAlignVertical: "top",
  },
  pickerTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
  },
  pickerText: {
    fontSize: 15,
    color: "#111827",
  },
  pickerDropdown: {
    marginTop: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    overflow: "hidden",
  },
  pickerItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  pickerItemText: {
    fontSize: 15,
    color: "#374151",
  },
  pickerItemSelected: {
    fontWeight: "600",
    color: "#136BAB",
  },
  bottomActions: {
    flexDirection: "row",
    padding: 20,
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#EF4444",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 12,
  },
  deleteText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  saveBtn: {
    flex: 1,
    backgroundColor: "#136BAB",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
