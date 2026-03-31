import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState } from 'react';
import { getAllRewards } from '@/service/apis';
import { Toast } from 'toastify-react-native';

export default function UserRewardsScreen() {
  const router = useRouter();

  const [rewards, setRewards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRewards = async () => {
    try {
      setLoading(true);

      const res = await getAllRewards({
        fields: [],
        conditions: [
          { condition: "status", value: "active", type: "equal" }
        ]
      });

      const data = res?.data?.data || [];

      // safety filter
      const filtered = data.filter((r: any) => r.status !== "deleted");

      setRewards(filtered);

    } catch (error) {
      console.log(error);
      Toast.error("Failed to load rewards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleClaim = (reward: any) => {
    console.log("Claim reward:", reward.id);

    // future API
    // claimReward(reward.id)

    Toast.success("Reward claimed");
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

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#007BFF" />
        </View>
      ) : (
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
                      by {item.company || "Company"}
                    </Text>
                  </View>

                  {/* ✅ CLAIM BUTTON */}
                  {/* <TouchableOpacity
                    style={styles.claimBtn}
                    onPress={() => handleClaim(item)}
                  >
                    <Text style={styles.claimText}>Claim</Text>
                  </TouchableOpacity> */}

                </View>
              ))
            ) : (
              <View style={{ alignItems: 'center', marginTop: 40 }}>
                <FontAwesome name="gift" size={60} color="#CBD5E1" />
                <Text style={{ marginTop: 10, color: '#64748B' }}>
                  No rewards available
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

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
    marginBottom: 4,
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

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});