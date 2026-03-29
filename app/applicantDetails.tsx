import {
    View,
    Text,
    Image,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { Linking } from "react-native";
const ApplicantDetails = () => {
    const params = useLocalSearchParams();
    const router = useRouter();

    const applicant = params.applicant
        ? JSON.parse(params.applicant)
        : null;

    if (!applicant) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
                <StatusBar barStyle="dark-content" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <FontAwesome name="angle-left" size={32} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Applicant Details</Text>
                    <View style={{ width: 32 }} />
                </View>
                <View style={styles.center}>
                    <Text style={{ color: "#666", fontSize: 15 }}>No Applicant Data Found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const skills = applicant.skills
        ? applicant.skills.split(",").map((s) => s.trim()).filter((s) => s)
        : [];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            <StatusBar barStyle="dark-content" />

            {/* Header - Same as JobDetails */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <FontAwesome name="angle-left" size={32} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Applicant Details</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <Image
                        source={{
                            uri:
                                applicant.avatar ||
                                "https://cdn-icons-png.flaticon.com/512/149/149071.png",
                        }}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                    <Text style={styles.name}>
                        {applicant.firstname} {applicant.lastname}
                    </Text>
                    <Text style={styles.role}>Applicant</Text>
                </View>

                {/* Contact Info */}
                <View style={styles.section}>
                    <View style={styles.infoRow}>
                        <Ionicons name="mail-outline" size={18} color="#007BFF" />
                        <View style={styles.infoContent}>
                            <Text style={styles.label}>Email</Text>
                            <Text style={styles.value} numberOfLines={2}>
                                {applicant.email}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <Ionicons name="call-outline" size={18} color="#007BFF" />
                        <View style={styles.infoContent}>
                            <Text style={styles.label}>Mobile</Text>
                            <Text style={styles.value}>{applicant.mobile}</Text>
                        </View>
                    </View>
                </View>

                {/* Education */}
                <View style={styles.section}>
                    <View style={styles.infoRow}>
                        <Ionicons name="school-outline" size={18} color="#007BFF" />
                        <View style={styles.infoContent}>
                            <Text style={styles.label}>Education</Text>
                            <Text style={styles.value}>
                                {applicant.degree} • {applicant.college}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Skills */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Skills</Text>
                    {skills.length > 0 ? (
                        <View style={styles.skillBox}>
                            {skills.map((skill, index) => (
                                <View key={index} style={styles.skillBadge}>
                                    <Text style={styles.skillText}>{skill}</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.noData}>No skills listed</Text>
                    )}
                </View>

                {/* About */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <View style={styles.box}>
                        <Text style={styles.descText}>
                            {applicant.about || "No description available"}
                        </Text>
                    </View>
                </View>

                {/* Action Buttons for Company */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => {
                            if (applicant.email) {
                                Linking.openURL(`mailto:${applicant.email}`);
                            }
                        }}
                    >
                        <Ionicons name="mail" size={18} color="#fff" />
                        <Text style={styles.actionText}>Email Applicant</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={() => {
                            if (applicant.mobile) {
                                Linking.openURL(`tel:${applicant.mobile}`);
                            }
                        }}
                    >
                        <Ionicons name="call" size={18} color="#007BFF" />
                        <Text style={[styles.actionText, { color: "#007BFF" }]}>
                            Call
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

export default ApplicantDetails;

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#ddd",
        backgroundColor: "#fff",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#333",
    },
    scrollContent: {
        paddingBottom: 30,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    profileCard: {
        alignItems: "center",
        padding: 20,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#E8E8E8",
    },
    avatar: {
        width: 110,
        height: 110,
        borderRadius: 55,
        marginBottom: 12,
        borderWidth: 3,
        borderColor: "#E8F4FF",
    },
    name: {
        fontSize: 22,
        fontWeight: "800",
        color: "#1A1A1A",
        marginBottom: 4,
    },
    role: {
        fontSize: 14,
        color: "#888",
        fontWeight: "500",
    },
    section: {
        margin: 16,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#333",
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 16,
    },
    infoContent: {
        flex: 1,
        marginLeft: 12,
    },
    label: {
        fontSize: 12,
        color: "#888",
        marginBottom: 3,
        fontWeight: "500",
    },
    value: {
        fontSize: 15,
        color: "#333",
        fontWeight: "500",
        lineHeight: 20,
    },
    skillBox: {
        flexDirection: "row",
        flexWrap: "wrap",
        backgroundColor: "#F8F9FA",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E8E8E8",
    },
    skillBadge: {
        backgroundColor: "#E8F4FF",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginRight: 8,
        marginBottom: 8,
    },
    skillText: {
        fontSize: 12,
        color: "#007BFF",
        fontWeight: "600",
    },
    noData: {
        fontSize: 13,
        color: "#999",
        fontStyle: "italic",
    },
    box: {
        backgroundColor: "#F8F9FA",
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E8E8E8",
    },
    descText: {
        fontSize: 14,
        color: "#555",
        lineHeight: 21,
    },
    actionContainer: {
        flexDirection: "row",
        margin: 16,
        gap: 12,
    },
    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#007BFF",
        paddingVertical: 13,
        borderRadius: 10,
        gap: 8,
    },
    secondaryButton: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#007BFF",
    },
    actionText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "600",
    },
});