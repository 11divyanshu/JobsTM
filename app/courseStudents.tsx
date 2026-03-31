    import { useEffect, useState } from "react";
    import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity
    } from "react-native";
    import { useLocalSearchParams, useRouter } from "expo-router";
    import { getUsersByIds } from "@/service/apis";
    import { FontAwesome } from "@expo/vector-icons";
    import * as Print from 'expo-print';
    import * as Sharing from 'expo-sharing';
    import * as FileSystem from 'expo-file-system/legacy';
    export default function CourseStudents() {
    const params = useLocalSearchParams();
    const router = useRouter();

    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchStudents = async () => {
        try {
        setLoading(true);

        const ids = JSON.parse(String(params.enrolled_users || "[]"));

        if (ids.length === 0) {
            setStudents([]);
            return;
        }

        const res = await getUsersByIds({
            fields: [],
            conditions: [
            {
                condition: "id",
                value: ids,
                type: "in"
            }
            ]
        });

        setStudents(res?.data?.data || []);

        } catch (err) {
        console.log(err);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    if (loading) {
        return (
        <View style={styles.loader}>
            <ActivityIndicator size="large" color="#007BFF" />
        </View>
        );
    }

    const courseName = String(params.title || "Course Report");
    const handleExportPDF = async () => {
  try {
    if (students.length === 0) {
      alert("No students to export");
      return;
    }

    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleDateString();
    const formattedTime = currentDate.toLocaleTimeString();

    const html = `
      <html>
        <body style="font-family: Arial; padding: 20px;">
          <h2>${courseName}</h2>
          <p>Generated on ${formattedDate} at ${formattedTime}</p>

          <h3>Enrolled Students (${students.length})</h3>

          <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse: collapse;">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
            </tr>

            ${students.map((s, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${s.firstname || s.companyname || "User"}</td>
                <td>${s.email}</td>
              </tr>
            `).join("")}
          </table>
        </body>
      </html>
    `;

    // 🔥 create pdf
    const { uri } = await Print.printToFileAsync({ html });

    // 🔥 SAFE FILE NAME (VERY IMPORTANT)
    const safeName = courseName
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();

    const newPath = FileSystem.documentDirectory + safeName + ".pdf";

    // 🔥 rename file
    await FileSystem.moveAsync({
      from: uri,
      to: newPath,
    });

    // 🔥 open/share (now with correct name)
    await Sharing.shareAsync(newPath);

  } catch (err) {
    console.log(err);
  }
};
    return (
        <View style={styles.container}>

        {/*  HEADER */}
        <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                <FontAwesome name="angle-left" size={26} color="#000" />
                </TouchableOpacity>
            
                <Text style={styles.headerTitle}>Enrolled Students </Text>
            
                {/* spacer for center alignment */}
                <View style={{ width: 26 }} />
            </View>

        {/*  COUNT */}
        <View style={styles.statsBox}>
            <Text style={styles.statsNumber}>{students.length}</Text>
            <Text style={styles.statsLabel}>Enrolled Students</Text>
        </View>
    <TouchableOpacity style={styles.pdfBtn} onPress={handleExportPDF}>
    <FontAwesome name="file-pdf-o" size={18} color="#fff" />
    <Text style={styles.pdfText}>Export as PDF</Text>
    </TouchableOpacity>
        {/*  LIST */}
        <FlatList
            data={students}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item, index }) => (
            <View style={styles.card}>

                {/* Avatar */}
                <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                    {(item.firstname || item.companyname || "U")[0]}
                </Text>
                </View>

                {/* Info */}
                <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                    {item.firstname || item.companyname || "User"}
                </Text>

                <Text style={styles.email}>{item.email}</Text>
                </View>

                {/* Index badge */}

            </View>
            )}
            ListEmptyComponent={() => (
            <View style={styles.empty}>
                <FontAwesome name="users" size={50} color="#CBD5E1" />
                <Text style={styles.emptyText}>No students enrolled</Text>
            </View>
            )}
        />

        </View>
    );
    }
    const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    header: {
    marginTop: 35,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },

    statsBox: {
        margin: 16,
        padding: 16,
        borderRadius: 16,
        backgroundColor: "#0F172A",
        alignItems: "center",
    },

    statsNumber: {
        fontSize: 28,
        fontWeight: "900",
        color: "#FCD34D",
    },

    statsLabel: {
        color: "#CBD5E1",
        fontSize: 13,
    },

    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 14,
        marginBottom: 12,

        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },

    avatar: {
        width: 45,
        height: 45,
        borderRadius: 50,
        backgroundColor: "#007BFF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    avatarText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },

    name: {
        fontSize: 15,
        fontWeight: "700",
        color: "#0F172A",
    },

    email: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 2,
    },

    indexBadge: {
        backgroundColor: "#E2E8F0",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },

    indexText: {
        fontSize: 12,
        fontWeight: "700",
    },

    empty: {
        alignItems: "center",
        marginTop: 60,
    },

    emptyText: {
        marginTop: 10,
        color: "#64748B",
    },

    loader: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    pdfBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EF4444",
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
    gap: 8,
    },

    pdfText: {
    color: "#fff",
    fontWeight: "700",
    },
    });