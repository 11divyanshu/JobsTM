
import { auth } from '@/firebaseConfig';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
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
const innerLogo = require('@/assets/innerlogo.png');

export default function HomeScreen() {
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
        text2: 'Failed to load profile',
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

  const logOutFeature = () => {
    signOut(auth)
      .then(() => {
        AsyncStorage.removeItem('user_data');
        router.replace('/welcome');
      })
      .catch((error) => {
        console.log('Logout error:', error);
        Toast.show({
          type: 'error',
          text1: 'Logout Failed',
          text2: 'Please try again',
        });
      });
  };

  const handleLogout = () => {
    Toast.show({
      type: 'info',
      text1: 'Logging out of your profile',
      position: 'center',
      autoHide: true,
      onHide: logOutFeature,
    });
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

  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const difference = Date.now() - birthDate.getTime();
    const ageDate = new Date(difference);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const skills = userData?.skills
    ? userData.skills.split(',').map((s) => s.trim()).filter((s) => s)
    : [];

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007BFF" />
        <Text style={{ marginTop: 12, color: '#666', fontSize: 14 }}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  if (!userData) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="person-outline" size={64} color="#ccc" />
        <Text style={{ color: '#666', fontSize: 15, marginTop: 12 }}>No User Data Found</Text>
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
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => router.push('/editProfile')}>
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
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileholder}>
            {userData.avatar ? (
              <Image source={{ uri: userData.avatar }} style={styles.photo} resizeMode="cover" />
            ) : (
              <Image source={innerLogo} style={styles.photo} resizeMode="cover" />
            )}
          </View>
          <Text style={styles.profileName}>
            {userData.firstname} {userData.lastname}
          </Text>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {userData.usertype === 'student' ? 'Job Seeker' : userData.usertype || 'User'}
            </Text>
          </View>
          {/* {userData.status && (
            <View style={[styles.statusChip, { backgroundColor: userData.status === 'active' ? '#d4edda' : '#f8d7da' }]}>
              <Text style={[styles.statusText, { color: userData.status === 'active' ? '#155724' : '#721c24' }]}>
                {userData.status === 'active' ? '✓ Active' : '⚠ Inactive'}
              </Text>
            </View>
          )} */}
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.infoCard}>
            {/* <InfoRow 
              icon="person-outline" 
              label="User ID" 
              value={userData.id || userData.uid || 'N/A'} 
              color="#007BFF"
            /> */}
            <InfoRow 
              icon="mail-outline" 
              label="Email" 
              value={userData.email || 'N/A'} 
              color="#007BFF"
            />
            <InfoRow 
              icon="call-outline" 
              label="Mobile" 
              value={userData.mobile || userData.contact || 'Not added'} 
              color="#007BFF"
            />
            <InfoRow 
              icon="calendar-outline" 
              label="Date of Birth" 
              value={userData.dob ? new Date(userData.dob).toLocaleDateString('en-IN') : 'Not added'} 
              color="#28a745"
            />
            {userData.dob && (
              <InfoRow 
                icon="time-outline" 
                label="Age" 
                value={`${calculateAge(userData.dob)} years`} 
                color="#28a745"
                noBorder
              />
            )}
            <InfoRow 
              icon="male-outline" 
              label="Gender" 
              value={userData.gender ? (userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1)) : 'Not added'} 
              color="#28a745"
              noBorder
            />
          </View>
        </View>

        {/* Education Details */}
        {(userData.degree || userData.college || userData.duration || userData.semester || userData.cgpa) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education Details</Text>
            <View style={styles.infoCard}>
              {userData.degree && (
                <InfoRow 
                  icon="school-outline" 
                  label="Degree" 
                  value={userData.degree} 
                  color="#007BFF"
                />
              )}
              {userData.college && (
                <InfoRow 
                  icon="business-outline" 
                  label="College" 
                  value={userData.college} 
                  color="#007BFF"
                />
              )}
              {userData.duration && (
                <InfoRow 
                  icon="time-outline" 
                  label="Duration" 
                  value={userData.duration} 
                  color="#007BFF"
                />
              )}
              {userData.semester && (
                <InfoRow 
                  icon="list-outline" 
                  label="Semester" 
                  value={`Semester ${userData.semester}`} 
                  color="#007BFF"
                />
              )}
              {userData.cgpa && (
                <InfoRow 
                  icon="star-outline" 
                  label="CGPA" 
                  value={userData.cgpa} 
                  color="#ffc107"
                  noBorder
                />
              )}
            </View>
          </View>
        )}

        {/* Skills & About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills & About</Text>
          
          {skills.length > 0 ? (
            <View style={styles.skillBox}>
              {skills.map((skill, index) => (
                <View key={index} style={styles.skillBadge}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="rails-light" size={32} color="#999" />
              <Text style={styles.emptyText}>No skills added yet</Text>
            </View>
          )}
          
          {userData.about && (
            <View style={styles.aboutCard}>
              <Text style={styles.aboutLabel}>About Me</Text>
              <Text style={styles.aboutText}>{userData.about}</Text>
            </View>
          )}
        </View>

        {/* Address & Contact */}
        {(userData.address || userData.contact) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address & Contact</Text>
            <View style={styles.infoCard}>
              {userData.address && (
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={18} color="#007BFF" />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Address</Text>
                    <Text style={styles.infoValue}>{userData.address}</Text>
                  </View>
                </View>
              )}
              {userData.contact && !userData.mobile && (
                <View style={[styles.infoRow, { marginBottom: 0 }]}>
                  <Ionicons name="call-outline" size={18} color="#007BFF" />
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>Contact Number</Text>
                    <Text style={styles.infoValue}>{userData.contact}</Text>
                  </View>
                </View>
              )}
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

        {/* Quick Actions */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/appliedJobs')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#28a74520' }]}>
                <Ionicons name="briefcase-outline" size={24} color="#28a745" />
              </View>
              <Text style={styles.quickActionTitle}>Applied Jobs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/savedJobs')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#ffc10720' }]}>
                <Ionicons name="bookmark-outline" size={24} color="#ffc107" />
              </View>
              <Text style={styles.quickActionTitle}>Saved Jobs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/editProfile')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#007BFF20' }]}>
                <Ionicons name="create-outline" size={24} color="#007BFF" />
              </View>
              <Text style={styles.quickActionTitle}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/settings')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#6c757d20' }]}>
                <Ionicons name="settings-outline" size={24} color="#6c757d" />
              </View>
              <Text style={styles.quickActionTitle}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View> */}

        {/* Settings Menu */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="settings-outline" size={20} color="#6c757d" />
            </View>
            <Text style={styles.menuTitle}>Account Settings</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/notifications')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="notifications-outline" size={20} color="#28a745" />
            </View>
            <Text style={styles.menuTitle}>Notifications</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/privacy')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#dc3545" />
            </View>
            <Text style={styles.menuTitle}>Privacy & Security</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/help')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconWrapper}>
              <Ionicons name="help-circle-outline" size={20} color="#17a2b8" />
            </View>
            <Text style={styles.menuTitle}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </TouchableOpacity>
        </View> */}

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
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
  skillBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginBottom: 12,
  },
  skillBadge: {
    backgroundColor: '#E8F4FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    fontSize: 12,
    color: '#007BFF',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
    marginTop: 8,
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  menuIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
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