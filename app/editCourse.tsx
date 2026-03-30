import { updateCourse } from "@/service/apis";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import ToastManager, { Toast } from "toastify-react-native";

// import { updateCourse } from "@/service/apis";

export default function EditCourseScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const [title, setTitle] = useState(params.title as string);
    const [description, setDescription] = useState(params.description as string);
    const [price, setPrice] = useState(params.price as string);
    const [duration, setDuration] = useState(params.duration as string);
    const [category, setCategory] = useState(params.category as string);
    const [instructor, setInstructor] = useState(params.instructor as string); // fixed typo

    const handleUpdate = async () => {
        try {
            const payload = {
            
                fields : ["title", "description", "price", "duration", "category", "instructor"],

                conditions : [
                    { condition: "id", value: params.id, type: "equal" }
                ],
                updates : { title: title, description: description, price: price, duration: duration, category: category, instructor: instructor }

            };
            
            const res = await updateCourse(payload);

            Toast.success("Course updated successfully");
            setTimeout(() => {
                router.back();
            }, 1000);
        } catch (error) {
            Toast.error("Update failed");
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
        >
            <ScrollView style={styles.container} bounces={false}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <FontAwesome name="angle-left" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Edit Course</Text>


                </View>
                <Text style={styles.title}>Edit Course</Text>

                <View style={styles.formCard}>
                    <Text style={styles.label}>Title</Text>
                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Enter course title"
                        style={styles.input}
                        placeholderTextColor="#9CA3AF"
                    />

                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Describe the course in detail"
                        multiline
                        style={[styles.input, styles.textArea]}
                        placeholderTextColor="#9CA3AF"
                    />

                    <View style={styles.row}>
                        <View style={styles.col}>
                            <Text style={styles.label}>Price (₹)</Text>
                            <TextInput
                                value={price}
                                onChangeText={setPrice}
                                placeholder="0"
                                style={styles.input}
                                keyboardType="numeric"
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>

                        <View style={styles.col}>
                            <Text style={styles.label}>Duration</Text>
                            <TextInput
                                value={duration}
                                onChangeText={setDuration}
                                placeholder="e.g. 6 weeks"
                                style={styles.input}
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                    </View>

                    <View style={styles.row}>
                        <View style={styles.col}>
                            <Text style={styles.label}>Category</Text>
                            <TextInput
                                value={category}
                                onChangeText={setCategory}
                                placeholder="Standard / Premium"
                                style={styles.input}
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>

                        <View style={styles.col}>
                            <Text style={styles.label}>Instructor</Text>
                            <TextInput
                                value={instructor}
                                onChangeText={setInstructor}
                                placeholder="Name of instructor"
                                style={styles.input}
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    </TouchableOpacity>
                </View>

                <ToastManager />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8fafc",
        padding: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1e293b",
        marginBottom: 24,
        marginTop: 16,
    },
    formCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
        marginBottom: 6,
    },
    input: {
        backgroundColor: "#f8fafc",
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
        color: "#1e293b",
    },
    textArea: {
        height: 120,
        textAlignVertical: "top",
    },
    row: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
    },
    col: {
        flex: 1,
    },
    saveButton: {
        backgroundColor: "#4f46e5",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 12,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        backgroundColor: '#fff',
        marginTop: 30
    },
    headerTitle: {
        marginLeft: 10, // or any value
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
});