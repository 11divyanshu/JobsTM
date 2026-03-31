import { useLocalSearchParams, useRouter } from "expo-router";
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Image,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { applyJob } from "../service/apis";
import { useState } from "react";
import { deleteJob } from '../service/apis';
import { Toast } from 'toastify-react-native';
import { Alert } from "react-native";
const JobDetails = () => {
    const params = useLocalSearchParams();
    const router = useRouter();

    const isCompanyOwner = params.usertype === "company";
    const requiredSkills = params.required_skills
        ? JSON.parse(params.required_skills)
        : [];
    const [loading, setLoading] = useState(false);
    const studentSkills = params.skills

    const studentSkillsArray = studentSkills

        ? studentSkills.split(",").map(s => s.trim().toLowerCase())
        : [];
    const skills = requiredSkills.map(skill => {
        const isMatched = studentSkillsArray.includes(skill.toLowerCase());

        return {
            name: skill,
            matched: isMatched
        };
    });
    const [applicantsState, setApplicantsState] = useState(() => {
        try {
            return params.applicants ? JSON.parse(params.applicants) : [];
        } catch {
            return [];
        }
    });

   const handleDeleteJob = () => {
  Alert.alert(
    "Delete Job",
    "Are you sure you want to delete this job?",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const payload = {
              fields: ["status"],
              conditions: [
                {
                  condition: "id",
                  value: params.id,
                  type: "equal"
                }
              ],
              updates: {
                status: "deleted"
              }
            };

            const res = await deleteJob(payload);

            if (res?.status === 200) {
              Toast.success("Job deleted successfully ✅");
              setTimeout(() => router.back(), 500);
            } else {
              Toast.error("Delete failed ❌");
            }

          } catch (err) {
            console.log(err);
            Toast.error("Server error ⚠️");
          }
        }
      }
    ]
  );
};
    const handleApplyJob = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const userId = params.userID;


            let applicants = applicantsState;

            if (applicants.includes(userId)) {
                alert("Already Applied");
                return;
            }

            //  updated array
            const updatedApplicants = [...applicants, userId];

            //  API call (IMPORTANT FORMAT)
            await applyJob(params.id, {
                updates: {
                    applicants: JSON.stringify(updatedApplicants)
                }
            });
            setApplicantsState(updatedApplicants);
            alert("Job Applied Successfully ");

        } catch (error) {
            console.log("Error:", error);
            alert("Something went wrong ");
        }
        finally {
            setLoading(false);
        }
    };

    const isApplied = applicantsState.includes(params.userID);


    console.log("requiredskills: ", requiredSkills);
    console.log("student skills ", studentSkills);
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <FontAwesome name="angle-left" size={32} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Job Details</Text>
                <Ionicons name="bookmark-outline" size={28} color="#fff" />
            </View>

            {/* Scrollable Content */}
            <ScrollView contentContainerStyle={{ paddingBottom: 10 }}>
                {/* Profile */}
                <View style={styles.profile}>
                    <Image source={{ uri: params.image }} style={styles.avatar} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.title}>{params.title}</Text>
                        <Text style={styles.company}>{params.company}</Text>
                    </View>
                </View>

                {/* Data */}
                <View style={{ margin: 20, marginBottom: 10 }}>
                    <View style={styles.row}>
                        <Text style={styles.label}>Expected Salary</Text>
                        <Text style={styles.salary}>{params.salary}</Text>
                    </View>

                    <View style={styles.row}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.meta}>{params.location}</Text>
                    </View>

                    <View style={styles.row}>
                        <Ionicons name="time-outline" size={16} color="#666" />
                        <Text style={styles.meta}>Posted {new Date(params.created_at).toDateString()}</Text>
                    </View>

                    {params.usertype === "company" && (
                        <View style={styles.row}>
                            <Ionicons name="people-outline" size={16} color="#666" />
                            <Text style={styles.meta}>
                                {applicantsState.length} Applicants
                            </Text>
                        </View>
                    )}
                </View>

                {/* Skills */}
                {/* Candidate View → Skills Matched */}
                {params.usertype !== "company" && (
                    <View style={{ margin: 20 }}>
                        <Text style={styles.sectionTitle}>Skills Matched</Text>

                        <View style={styles.skillBox}>
                            {skills.map((skill, index) => (
                                <SkillBadge key={index} skill={skill} />
                            ))}
                        </View>

                        <Text style={styles.matchText}>
                            Congratulations!!{" "}
                            <Text style={{ color: "#000" }}>
                                {Math.round(
                                    (skills.filter((s) => s.matched).length / skills.length) * 100
                                )}
                                % skills are matched
                            </Text>
                        </Text>
                    </View>
                )}

                {/* Company View → Required Skills */}
                {params.usertype === "company" && (
                    <View style={{ margin: 20 }}>
                        <Text style={styles.sectionTitle}>Required Skills</Text>

                        <View style={styles.skillBox}>
                            {requiredSkills.map((skill, index) => (
                                <View key={index} style={[styles.badge, styles.badgeActive]}>
                                    <Text style={{ color: "#fff", fontWeight: "600" }}>
                                        {skill}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}
                {/* Employment Type */}
                <View style={{ marginHorizontal: 20 }}>
                    <Text style={styles.sectionTitle}>Employment Type</Text>

                    <View style={styles.box}>
                        <View style={styles.row}>
                            <Ionicons name="briefcase-outline" size={18} color="#666" />
                            <Text style={styles.meta}>
                                {params.job_type}
                            </Text>
                        </View>

                        {/* <View style={styles.row}>
                            <Ionicons name="time-outline" size={18} color="#666" />
                            <Text style={styles.meta}>
                                {params.time || "6:00 PM - 10:00 PM"}
                            </Text>
                        </View> */}

                        {/* <View style={styles.row}>
                            <Ionicons name="calendar-outline" size={18} color="#666" />
                            <Text style={styles.meta}>
                                {params.date || "12 Aug - 14 Aug, 2024"}
                            </Text>
                        </View> */}
                    </View>
                </View>

                {/* Job Description */}
                <View style={{ margin: 20 }}>
                    <Text style={styles.sectionTitle}>Job Description</Text>

                    <View style={styles.box}>
                        <Text style={styles.descText}>
                            {params.description}
                        </Text>

                        {/* Responsibilities */}

                        {/* <Text style={styles.subTitle}>Responsibilities:</Text>
                        {[
                            "Assist in event setup, registration, and guest coordination.",
                            "Help manage on-site operations, including coordinating with vendors and staff.",
                            "Ensure smooth running of the event by troubleshooting small issues.",
                            "Provide excellent customer service to attendees.",
                        ].map((item, i) => (
                            <Text key={i} style={styles.bullet}>• {item}</Text>
                        ))} */}

                        {/* Skills Required */}
                        {/* <Text style={styles.subTitle}>Skills Required:</Text>
                        {[
                            "Strong communication skills.",
                            "Ability to multitask in a fast-paced environment.",
                            "Positive attitude and problem-solving abilities.",
                            "Prior experience in event management (preferred but not mandatory).",
                        ].map((item, i) => (
                            <Text key={i} style={styles.bullet}>• {item}</Text>
                        ))} */}

                        {/* Eligibility */}
                        {/* <Text style={styles.subTitle}>Eligibility:</Text>
                        {[
                            "Open to college students and recent graduates.",
                            "Must be available to work on weekends.",
                        ].map((item, i) => (
                            <Text key={i} style={styles.bullet}>• {item}</Text>
                        ))} */}

                        {/* Perks */}
                        {/* <Text style={styles.subTitle}>Perks and Benefits:</Text>
                        {[
                            "Opportunity to gain hands-on experience in event management.",
                            "Access to exclusive discount coupons for local stores.",
                            "Certificate of participation and performance-based bonuses.",
                        ].map((item, i) => (
                            <Text key={i} style={styles.bullet}>• {item}</Text>
                        ))} */}
                    </View>
                </View>

                {/* About Company */}
                <View style={{ margin: 20, marginTop: 0, marginBottom: 0 }}>
                    <Text style={styles.sectionTitle}>About Company</Text>

                    <View style={styles.box}>
                        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>

                            {/* Logo */}
                            <View>
                                <Image source={{ uri: params.image }} style={styles.avatar} />
                            </View>

                            <View style={{ marginLeft: 10 }}>
                                <Text style={{ fontWeight: "600", fontSize: 15 }}>
                                    {params.company || "Ace Event Planner"}
                                </Text>
                                {/* <Text style={{ color: "#777", fontSize: 13 }}>
                                    Event Management
                                </Text> */}
                            </View>
                        </View>

                        <Text style={styles.descText}>
                            {params.aboutCompany}</Text>
                    </View>
                </View>

            </ScrollView>

            {/* Bottom Apply Button */}
            <View style={styles.applyContainer}>
                {isCompanyOwner ? (
      <View style={styles.buttonContainer}>

  {/* Row 1 → Edit + Delete */}
  <View style={styles.rowButtons}>

    <TouchableOpacity
      style={[styles.actionButton, styles.editButton]}
      onPress={() => router.push({ pathname: '/editJob', params })}
    >
      <Text style={styles.actionText}>Edit Job</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[styles.actionButton, styles.deleteButton]}
      onPress={handleDeleteJob}
    >
      <Text style={styles.actionText}>Delete</Text>
    </TouchableOpacity>

  </View>

  {/* Row 2 → View Applicants */}
  <TouchableOpacity
    style={[styles.fullButton, styles.viewButton]}
    onPress={() =>
      router.push({
        pathname: "/viewApplicants",
        params: {
          applicants: JSON.stringify(applicantsState)
        }
      })
    }
  >
    <Text style={styles.actionText}>View Applicants</Text>
  </TouchableOpacity>

</View>
                ) : (
                    <TouchableOpacity
                        style={[
                            styles.applyButton,
                            isApplied && { backgroundColor: "green" }
                        ]}
                        onPress={handleApplyJob}
                        disabled={isApplied}
                    >
                        <Text style={styles.applyText}>
                            {isApplied ? "Applied" : "Apply For Job"}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
};



const SkillBadge = ({ skill }) => {
    return (
        <View
            style={[
                styles.badge,
                skill.matched ? styles.badgeActive : styles.badgeInactive,
            ]}
        >
            <Text
                style={{
                    color: skill.matched ? "#fff" : "#007BFF",
                    fontWeight: "600",
                }}
            >
                {skill.name} {skill.matched && "✓"}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
    },
    profile: {
        margin: 15,
        marginBottom: 0,
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 22,
        marginRight: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: "600",
    },
    company: {
        color: "#777",
        fontSize: 13,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },
    label: {
        color: "#777",
        fontSize: 13,
    },
    salary: {
        marginLeft: "auto",
        color: "#007BFF",
        fontWeight: "600",
    },
    meta: {
        marginLeft: 6,
        color: "#666",
        fontSize: 13,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 10,
    },
    skillBox: {
        flexDirection: "row",
        flexWrap: "wrap",
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 10,
    },
    badge: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        margin: 4,
    },
    badgeActive: {
        backgroundColor: "#007BFF",
    },
    badgeInactive: {
        backgroundColor: "#e6f0ff",
    },
    matchText: {
        marginTop: 8,
        color: "green",
        fontWeight: "600",
    },
    box: {
        borderWidth: 1,
        borderColor: "#eee",
        borderRadius: 12,
        padding: 12,
        backgroundColor: "#fafafa",
    },
    applyContainer: {
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: "#eee",
        backgroundColor: "#fff",
    },
    applyButton: {
        backgroundColor: "#007BFF",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    applyText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },

    subTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginTop: 10,
        marginBottom: 4,
        color: "#333",
    },

    bullet: {
        fontSize: 13,
        color: "#555",
        marginLeft: 4,
        marginBottom: 2,
        lineHeight: 18,
    },

    descText: {
        fontSize: 13,
        color: "#555",
        lineHeight: 20,
    },

    logoCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#007BFF",
        justifyContent: "center",
        alignItems: "center",
    },
    buttonRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 10,
},
buttonContainer: {
  gap: 12,
},

rowButtons: {
  flexDirection: "row",
  justifyContent: "space-between",
},

actionButton: {
  width: "48%", // 🔥 FIX (instead of flex:1)
  paddingVertical: 14,
  borderRadius: 10,
  alignItems: "center",
},

fullButton: {
  width: "100%",
  paddingVertical: 14,
  borderRadius: 10,
  alignItems: "center",
},

actionText: {
  color: "#fff",
  fontSize: 15,
  fontWeight: "600",
},

editButton: {
  backgroundColor: "#007BFF",
},

deleteButton: {
  backgroundColor: "#EF4444",
},

viewButton: {
  backgroundColor: "#28a745",
},
});

export default JobDetails;