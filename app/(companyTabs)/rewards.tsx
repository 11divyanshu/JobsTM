import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { useEffect, useState } from 'react';
import { getMyPostedReward } from '@/service/apis';
import {Toast} from 'toastify-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteReward } from '@/service/apis';
import { Alert } from 'react-native';
export default function RewardsScreen() {
  const router = useRouter();
const [rewards, setRewards] = useState<any[]>([]);
const [loading, setLoading] = useState(false);
const [userData, setUserData] = useState<any>(null);
useEffect(() => {
  const getUser = async () => {
    const data = await AsyncStorage.getItem('user_data');
    if (data) {
      setUserData(JSON.parse(data));
    }
  };

  getUser();
}, []);

useEffect(() => {
  if (userData?.id) {
    fetchRewards();
  }
}, [userData?.id]);

const fetchRewards = async () => {
  try {
    setLoading(true);

    const res = await getMyPostedReward({
      fields: [],
        conditions: [
        { condition: "company_id", value: userData?.id, type: "equal" },
        { condition: "status", value: "active", type: "equal" }
      ]
    });

  

    const data = res?.data?.data || [];

    setRewards(data);

  } catch (error) {
    console.log(error);
    Toast.error("Failed to load rewards");
  } finally {
    setLoading(false);
  }
};

const handleDelete = (rewardId: any) => {
  Alert.alert(
    "Delete Reward",
    "Are you sure you want to delete this reward?",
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
                  value: rewardId,
                  type: "equal"
                }
              ],
              updates: {
                status: "deleted"
              }
            };

            const res = await deleteReward(payload);

            if (res?.status === 200) {
              Toast.success("Reward deleted successfully ✅");

              // 🔥 UI update
              setRewards(prev => prev.filter(r => r.id !== rewardId));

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
  return (
    <View style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="angle-left" size={28} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Rewards</Text>

        <View style={{ width: 28 }} />
      </View>

      {/* Rewards List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Rewards</Text>
          <Text style={styles.sectionSubtitle}>
            Rewards offered by top companies
          </Text>

          {rewards.length > 0 ? (
  rewards.map((item) => (
    <View key={item.id} style={styles.rewardCard}>
      
      <Image
        source={{ uri: item.logo || 'https://via.placeholder.com/50' }}
        style={styles.companyLogo}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.rewardTitle}>{item.title}</Text>
        <Text style={styles.companyName}>
          by {item.company || "Unknown"}
        </Text>
      </View>

    <View style={{ flexDirection: "row", gap: 8 }}>
  
  {/* Claim */}
  {/* <TouchableOpacity style={styles.claimBtn}>
    <Text style={styles.claimText}>Claim</Text>
  </TouchableOpacity> */}

  {/* Delete */}
  <TouchableOpacity
    style={[styles.claimBtn, { backgroundColor: "#EF4444" }]}
    onPress={() => handleDelete(item.id)}
  >
    <FontAwesome name="trash" size={14} color="#fff" />
  </TouchableOpacity>

</View>
    </View>
  ))
) : (
  <View style={{ alignItems: 'center', marginTop: 40 }}>
    <FontAwesome name="gift" size={60} color="#CBD5E1" />
    <Text style={{ marginTop: 10, color: '#64748B' }}>
      No rewards found
    </Text>
  </View>
)}
        </View>

        {/* Create Reward */}
        <View style={styles.earnSection}>
          <Text style={styles.sectionTitle}>Manage Rewards</Text>
<TouchableOpacity
  style={styles.earnCard}
  onPress={() => router.push('/createReward')}
>
  <FontAwesome name="plus-circle" size={22} color="#fff" />
  <Text style={styles.earnText}>Create Reward</Text>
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

  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 14,
  },

  sectionSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 14,
  },

  rewardCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  companyLogo: {
    width: 46,
    height: 46,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: "#F1F5F9",
  },

  rewardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },

  companyName: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },

  claimBtn: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },

  claimText: {
    color: "#fff",
    fontWeight: "600",
  },

  earnSection: {
    padding: 16,
    marginTop: 10,
  },

  earnCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007BFF",
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },

  earnText: {
    color: "#fff",
    fontWeight: "600",
  },
});