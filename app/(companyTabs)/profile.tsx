// import { auth } from '@/firebaseConfig';
// import { FontAwesome } from '@expo/vector-icons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Link, useRouter } from 'expo-router';
// import { signOut } from 'firebase/auth';
// import { useEffect, useState } from 'react';
// import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import ToastManager, { Toast } from 'toastify-react-native';
// const innerLogo = require('@/assets/innerlogo.png');

// export default function HomeScreen() {
//   const router = useRouter();
//   const [userData, setUserData] = useState(null);
//   useEffect(()=>{
//     const getData = async ()=>{
//       const jsonValue = await AsyncStorage.getItem('user_data');
//       setUserData(jsonValue != null ? JSON.parse(jsonValue) : null);
//     }
//     getData();
//   },[]);

//   const logOutFeature = ()=>{
//     signOut(auth).then(()=>{
//       router.replace('/welcome')
//     })
//   }
//   return (
//     <View style={styles.container}>
//       <View style={styles.pageTitle}>
//         <Text style={styles.chip}><Text>{userData && userData.usertype}</Text> Profile</Text>
//         <TouchableOpacity onPress={()=>{
//           Toast.show({
//             type: 'info',
//             text1: 'Logging out of your profile',
//             position: 'center',
//             autoHide: true,
//             onHide: logOutFeature
//           })
//         }}>
//           <Text style={{ color:"#000", fontSize: 14, fontWeight: 700 }}>Logout <FontAwesome name="caret-right" size={12} /></Text>
//         </TouchableOpacity>
//       </View>
//       <View style={styles.profilecontainer}>
//         <View style={styles.profileholder}>
//           <Image source={innerLogo} style={styles.photo}></Image>
//         </View>
//       </View>
//       <Text style={styles.profileName}>{userData && userData.firstname} {userData && userData.lastname}</Text>
//       <View style={styles.cardTitle}>
//         <Text style={styles.cardTitleText}>Basic Details</Text>
//         <Link href="/" style={styles.cardLink}><FontAwesome name="pencil" size={12} /> Edit</Link>
//       </View>
//       <ToastManager/>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: "#fff",
//     padding: 20,
//     paddingTop: 60,
//     flex: 1
//   },
//   profilecontainer: {
//     marginTop: 20
//   },
//   profileholder: {
//     height: 160,
//     width: 160,
//     borderRadius: 80,
//     overflow: 'hidden',
//     borderWidth: 4,
//     borderColor: '#136BAB',
//     marginLeft: 'auto',
//     marginRight: 'auto'
//   },
//   photo: {
//     height: 160,
//     width: 160,
//   },
//   profileName: {
//     textAlign: 'center',
//     marginTop: 10,
//     fontSize: 24,
//     fontWeight: 800
//   },
//   pageTitle: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   cardTitle: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginTop: 28
//   },
//   cardTitleText: {
//     fontSize: 20,
//     fontWeight: 800
//   },
//   cardLink: {
//     color: '#136BAB',
//     fontWeight: 800,
//     marginTop: 4
//   },
//   chip: {
//     color: '#136BAB',
//     backgroundColor: '#136BAB44',
//     paddingHorizontal: 8,
//     borderRadius: 10,
//     fontWeight: 600,
//     fontSize: 16,
//     textTransform: 'capitalize'
//   },
// });


import { FontAwesome, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import ToastManager, { Toast } from 'toastify-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
const innerLogo = require('@/assets/innerlogo.png');

export default function CompanyProfileScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      setLoading(true);
      const jsonValue = await AsyncStorage.getItem('user_data');
      setUserData(jsonValue != null ? JSON.parse(jsonValue) : null);
    } catch (error) {
      console.log('Error fetching user data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load company profile',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const openWebsite = async (url) => {
    if (!url) return;
    try {
      const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
      await WebBrowser.openBrowserAsync(formattedUrl);
    } catch (error) {
      console.log('Error opening website:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Could not open website',
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={{ marginTop: 12, color: '#666', fontSize: 14 }}>Loading company profile...</Text>
      </SafeAreaView>
    );
  }

  if (!userData) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="business-outline" size={64} color="#ccc" />
        <Text style={{ color: '#666', fontSize: 15, marginTop: 12 }}>No Company Data Found</Text>
        <TouchableOpacity 
          style={{ marginTop: 16, backgroundColor: '#007BFF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
          onPress={() => router.push('/welcome')}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>Go to Login</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <StatusBar barStyle="dark-content" />
      <ToastManager />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Company Profile</Text>
        <TouchableOpacity onPress={() => router.push('/editCompanyProfile')}>
          <Ionicons name="create-outline" size={28} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007BFF']}
            tintColor="#007BFF"
          />
        }
      >
        {/* Company Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileholder}>
            {userData.avatar ? (
              <Image source={{ uri: userData.avatar }} style={styles.photo} resizeMode="cover" />
            ) : (
              <Image source={innerLogo} style={styles.photo} resizeMode="cover" />
            )}
          </View>
          <Text style={styles.profileName}>
            {userData.companyname || 'Company Name'}
          </Text>
          {/* <View style={styles.chip}>
            <Text style={styles.chipText}>
              {userData.industry || 'Industry Not Specified'}
            </Text>
          </View> */}
          {/* {userData.status && (
            <View style={[styles.statusChip, { backgroundColor: userData.status === 'active' ? '#d4edda' : '#f8d7da' }]}>
              <Text style={[styles.statusText, { color: userData.status === 'active' ? '#155724' : '#721c24' }]}>
                {userData.status === 'active' ? '✓ Verified Company' : '⚠ Pending Verification'}
              </Text>
            </View>
          )} */}
        </View>

        {/* Company Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Information</Text>
          <View style={styles.infoCard}>
            <InfoRow 
              icon="mail-outline" 
              label="Email" 
              value={userData.email || 'Not added'} 
              color="#007BFF"
            />
            <InfoRow 
              icon="call-outline" 
              label="Mobile" 
              value={userData.mobile || 'Not added'} 
              color="#007BFF"
            />
            <InfoRow 
              icon="business-outline" 
              label="Registration No" 
              value={userData.registration || 'Not added'} 
              color="#28a745"
            />
            {userData.website && (
              <TouchableOpacity
                onPress={() => openWebsite(userData.website)}
                activeOpacity={0.7}
              >
                <View style={[styles.infoRow, { marginBottom: 14, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#F8F9FA' }]}>
                  <Ionicons name="globe-outline" size={18} color="#007BFF" />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Website</Text>
                    <Text style={[styles.infoValue, { color: '#007BFF', textDecorationLine: 'underline' }]}>
                      {userData.website}
                    </Text>
                  </View>
                  <Ionicons name="open-outline" size={18} color="#007BFF" />
                </View>
              </TouchableOpacity>
            )}
            {!userData.website && (
              <InfoRow 
                icon="globe-outline" 
                label="Website" 
                value="Not added" 
                color="#6c757d"
              />
            )}
            <InfoRow 
              icon="briefcase-outline" 
              label="Industry" 
              value={userData.industry || 'Not specified'} 
              color="#28a745"
            />
            <InfoRow 
              icon="people-outline" 
              label="Company Size" 
              value={userData.companySize || 'Not specified'} 
              color="#ffc107"
              noBorder
            />
          </View>
        </View>

        {/* Address & Contact */}
        {userData.address && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={18} color="#007BFF" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Office Address</Text>
                  <Text style={styles.infoValue}>{userData.address}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* About Company */}
        {userData.about && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Company</Text>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>Company Description</Text>
              <Text style={styles.aboutText}>{userData.about}</Text>
            </View>
          </View>
        )}

        {/* Account Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>
          <View style={styles.infoCard}>
            {/* <InfoRow 
              icon="shield-outline" 
              label="User Type" 
              value={userData.usertype ? (userData.usertype.charAt(0).toUpperCase() + userData.usertype.slice(1)) : 'N/A'} 
              color="#6c757d"
            /> */}
            {userData.created_at && (
              <InfoRow 
                icon="calendar-outline" 
                label="Joined Date" 
                value={formatDateTime(userData.created_at)} 
                color="#6c757d"
              />
            )}
            {userData.updated_at && (
              <InfoRow 
                icon="refresh-outline" 
                label="Last Updated" 
                value={formatDateTime(userData.updated_at)} 
                color="#6c757d"
                noBorder
              />
            )}
          </View>
        </View>

        {/* Quick Actions for Company */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/postJob')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#28a74520' }]}>
                <Ionicons name="add-circle-outline" size={24} color="#28a745" />
              </View>
              <Text style={styles.quickActionTitle}>Post Job</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/index')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#007BFF20' }]}>
                <Ionicons name="briefcase-outline" size={24} color="#007BFF" />
              </View>
              <Text style={styles.quickActionTitle}>My Jobs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/applications')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#ffc10720' }]}>
                <Ionicons name="document-text-outline" size={24} color="#ffc107" />
              </View>
              <Text style={styles.quickActionTitle}>Applications</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/editCompanyProfile')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#6c757d20' }]}>
                <Ionicons name="create-outline" size={24} color="#6c757d" />
              </View>
              <Text style={styles.quickActionTitle}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View> */}

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={() => router.push('/logout')}>
            <Ionicons name="log-out-outline" size={18} color="#dc3545" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable InfoRow Component
const InfoRow = ({ icon, label, value, color, noBorder }) => (
  <View style={[styles.infoRow, noBorder ? { marginBottom: 0, paddingBottom: 0, borderBottomWidth: 0 } : {}]}>
    <Ionicons name={icon} size={18} color={color} />
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileHeader: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  profileholder: {
    height: 110,
    width: 110,
    borderRadius: 55,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#E8F4FF',
  },
  photo: {
    height: 110,
    width: 110,
  },
  profileName: {
    textAlign: 'center',
    marginTop: 12,
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  chip: {
    backgroundColor: '#E8F4FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 8,
  },
  chipText: {
    color: '#007BFF',
    fontWeight: '600',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontWeight: '600',
    fontSize: 12,
  },
  section: {
    margin: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 3,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
    lineHeight: 20,
  },
  aboutCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  aboutLabel: {
    fontSize: 13,
    color: '#888',
    marginBottom: 6,
    fontWeight: '500',
  },
  aboutText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 21,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  logoutSection: {
    margin: 16,
    marginTop: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dc3545',
    gap: 8,
  },
  logoutText: {
    color: '#dc3545',
    fontSize: 15,
    fontWeight: '600',
  },
});