import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { postJob } from "@/service/apis";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

function PostJobScreen() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [touchable, setTouchable] = useState(true);

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    type: "",
    description: "",
    skills: [],
  });

  const [jobTypeOpen, setJobTypeOpen] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const data = await AsyncStorage.getItem("user_data");
        const parsedData = JSON.parse(data);
        // this is only for form prefilled data
        if (parsedData) {
          setUserData(parsedData);
          setForm((prev) => ({
            ...prev,
            company: parsedData.companyname
          }));
        }
      } catch (e) {
        console.log("Error loading user data", e);
      }
    };

    loadUserData();
  }, []);
  // Simple validation per step
  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!form.title.trim()) newErrors.title = "Job title is required";
      if (!form.company.trim()) newErrors.company = "Company name is required";
      if (!form.location.trim()) newErrors.location = "Location is required";
    } else if (currentStep === 2) {
      if (!form.salary.trim()) {
        newErrors.salary = "Salary is required";
      } else if (!/^\d+(\.\d+)?$/.test(form.salary.trim())) {
        newErrors.salary = "Enter a valid numeric salary (₹)";
      }
      if (form.skills.length === 0) {
  newErrors.skills = "Select at least one skill";
}
      if (!form.type.trim()) newErrors.type = "Job type is required";
      if (!form.description.trim()) {
        newErrors.description = "Description is required";
      } else if (form.description.trim().length < 20) {
        newErrors.description = "Description should be at least 20 characters";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear error for this field when user types
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const nextStep = () => {
    if (!validateStep(step)) return;
    setStep((s) => s + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const submitJob = async () => {
    if (!validateStep(step)) return;

    setTouchable(false);

    try {

      const payload = {
        fields: [
          "title",
          "company",
          "company_id",
          "aboutCompany",          
          "avatar",
          "location",
          "salary",
          "job_type",
          "description"
        ],
        inserts: {
          title: form.title,
          company: form.company,
          company_id: userData?.id, 
          aboutCompany: userData?.about, 
          image: userData?.avatar,
          location: form.location,
          salary: form.salary,
          job_type: form.type,
          description: form.description,
          required_skills: JSON.stringify(form.skills)
        }
      };

      const res = await postJob(payload);

      Alert.alert("Success", "Job posted successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);

    } catch (e) {
      console.log("API Error:", e?.response?.data || e.message);
      Alert.alert("Error", "Failed to post job.");
    } finally {
      setTouchable(true);
    }
  };

  // Progress bar width
  const progressWidth = step === 1 ? "33%" : step === 2 ? "66%" : "100%";
const SKILLS = [
  "React", "React Native", "Node.js", "Java", "Python",
  "Flutter", "MongoDB", "SQL", "AWS", "Docker"
];
const toggleSkill = (skill) => {
  setForm(prev => {
    if (prev.skills.includes(skill)) {
      return {
        ...prev,
        skills: prev.skills.filter(s => s !== skill)
      };
    } else {
      return {
        ...prev,
        skills: [...prev.skills, skill]
      };
    }
  });
};
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} disabled={!touchable}>
          <FontAwesome name="angle-left" size={28} color="#136BAB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Job</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <View style={styles.stepLabels}>
          <Text style={styles.stepLabel}>Details</Text>
          <Text style={styles.stepLabel}>Requirements</Text>
          <Text style={styles.stepLabel}>Review</Text>
        </View>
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
            {/* Step title */}
            <Text style={styles.stepTitle}>
              {step === 1 && "Basic Job Details"}
              {step === 2 && "Role & Compensation"}
              {step === 3 && "Review & Submit"}
            </Text>

            {/* STEP 1 */}
            {step === 1 && (
              <View style={styles.stepContent}>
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

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Company Name *</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: "#E5E7EB" }]}
                    value={form.company}
                    editable={false}
                    placeholder="Company Name"
                  />
                </View>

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

                <Text style={styles.hint}>
                  Be specific in the title and location to attract the right candidates.
                </Text>
              </View>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <View style={styles.stepContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Salary (₹) *</Text>
                  <TextInput
                    placeholder="e.g. 600000"
                    keyboardType="numeric"
                    style={[styles.input, errors.salary && styles.inputError]}
                    value={form.salary}
                    onChangeText={(v) => handleChange("salary", v)}
                    placeholderTextColor="#9AA0A6"
                  />
                  {errors.salary && <Text style={styles.errorText}>{errors.salary}</Text>}
                  <Text style={styles.hint}>
                    You can enter annual or monthly amount; clarify in description if needed.
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Job Type *</Text>
                  <TouchableOpacity
                    style={[styles.pickerTrigger, errors.type && styles.inputError]}
                    onPress={() => setJobTypeOpen((v) => !v)}
                    activeOpacity={0.7}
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
                      {JOB_TYPES.map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={styles.pickerItem}
                          onPress={() => {
                            handleChange("type", t);
                            setJobTypeOpen(false);
                          }}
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
<View style={styles.inputGroup}>
  <Text style={styles.label}>Required Skills *</Text>

  {/* Selected Skills (chips) */}
  <View style={styles.chipsContainer}>
    {form.skills.map((skill) => (
      <TouchableOpacity
        key={skill}
        style={styles.chip}
        onPress={() => toggleSkill(skill)}
      >
        <Text style={styles.chipText}>{skill} ✕</Text>
      </TouchableOpacity>
    ))}
  </View>

  {/* Skills Options */}
  <View style={styles.skillsBox}>
    {SKILLS.map((skill) => (
      <TouchableOpacity
        key={skill}
        style={[
          styles.skillItem,
          form.skills.includes(skill) && styles.skillSelected
        ]}
        onPress={() => toggleSkill(skill)}
      >
        <Text
          style={[
            styles.skillText,
            form.skills.includes(skill) && styles.skillTextSelected
          ]}
        >
          {skill}
        </Text>
      </TouchableOpacity>
    ))}
  </View>

  {errors.skills && (
    <Text style={styles.errorText}>{errors.skills}</Text>
  )}
</View>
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
              </View>
            )}

            {/* STEP 3 - Review */}
            {step === 3 && (
              <View style={styles.reviewBox}>
                <ReviewRow label="Job Title" value={form.title} />
                <ReviewRow label="Company" value={form.company} />
                <ReviewRow label="Location" value={form.location} />
                <ReviewRow label="Salary" value={`₹${form.salary}`} />
                <ReviewRow label="Job Type" value={form.type} />
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Description</Text>
                  <Text style={styles.reviewValue}>{form.description}</Text>
                </View>

                <Text style={styles.reviewHint}>
                  Confirm that all details are correct. You can go back to edit any section.
                </Text>
              </View>
            )}

            {/* Buttons */}
            <View style={styles.buttonRow}>
              {step > 1 && (
                <TouchableOpacity
                  onPress={prevStep}
                  style={styles.secondaryBtn}
                  disabled={!touchable}
                >
                  <Text style={styles.secondaryText}>Back</Text>
                </TouchableOpacity>
              )}

              {step < 3 ? (
                <TouchableOpacity
                  onPress={nextStep}
                  style={[
                    styles.primaryBtn,
                    !touchable && styles.primaryBtnDisabled,
                  ]}
                  disabled={!touchable}
                >
                  <Text style={styles.primaryText}>Next</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={submitJob}
                  style={[
                    styles.primaryBtn,
                    !touchable && styles.primaryBtnDisabled,
                  ]}
                  disabled={!touchable}
                >
                  <Text style={styles.primaryText}>
                    {touchable ? "Submit Job" : "Posting..."}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ReviewRow({ label, value }) {
  return (
    <View style={styles.reviewRow}>
      <Text style={styles.reviewLabel}>{label}</Text>
      <Text style={styles.reviewValue}>{value || "—"}</Text>
    </View>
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
  progressContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#F3F4F6",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#136BAB",
    borderRadius: 3,
  },
  stepLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  stepLabel: {
    fontSize: 12,
    color: "#6B7280",
    flex: 1,
    textAlign: "center",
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
  stepTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 16,
  },
  stepContent: {
    marginBottom: 8,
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
  reviewBox: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
  },
  reviewRow: {
    marginBottom: 12,
  },
  reviewLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 4,
  },
  reviewValue: {
    fontSize: 15,
    color: "#111827",
    lineHeight: 22,
  },
  reviewHint: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 24,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: "#136BAB",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: 120,
    alignItems: "center",
  },
  primaryBtnDisabled: {
    backgroundColor: "#93C5FD",
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  secondaryBtn: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: 100,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  secondaryText: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 15,
  },
  chipsContainer: {
  flexDirection: "row",
  flexWrap: "wrap",
  marginBottom: 10,
},

chip: {
  backgroundColor: "#136BAB",
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 20,
  marginRight: 6,
  marginBottom: 6,
},

chipText: {
  color: "#fff",
  fontSize: 12,
},

skillsBox: {
  flexDirection: "row",
  flexWrap: "wrap",
  gap: 8,
},

skillItem: {
  borderWidth: 1,
  borderColor: "#D1D5DB",
  borderRadius: 20,
  paddingHorizontal: 12,
  paddingVertical: 6,
},

skillSelected: {
  backgroundColor: "#136BAB",
  borderColor: "#136BAB",
},

skillText: {
  fontSize: 13,
  color: "#374151",
},

skillTextSelected: {
  color: "#fff",
},
});

export default PostJobScreen;
