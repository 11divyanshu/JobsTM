import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const JobCard = ({ job, onPress }) => {
  return (
        
    <View style={styles.card}>
        <TouchableOpacity onPress={onPress} style={{ padding: 16 }}> 
      <View style={styles.header}>
        <Image source={{ uri: job.image }} style={styles.avatar} />

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.company}>{job.company}</Text>
        </View>

        {/* <TouchableOpacity>
          <Ionicons name="bookmark-outline" size={22} color="#333" />
        </TouchableOpacity> */}
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Expected Salary</Text>
        <Text style={styles.salary}>{job.salary}</Text>
      </View>

      <View style={styles.row}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <Text style={styles.meta}>{job.location}</Text>
      </View>

      <View style={styles.row}>
        <Ionicons name="time-outline" size={16} color="#666" />
        <Text style={styles.meta}> Posted {new Date(job.created_at).toDateString()} </Text>
      </View>

      {/* <Text style={styles.footer}>
        {job.applicants} Applicants • {job.match}% Job Match
      </Text> */}
      </TouchableOpacity>
    </View>
      
  );
};

export default JobCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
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
  footer: {
    marginTop: 10,
    color: "#999",
    fontSize: 12,
  },
});