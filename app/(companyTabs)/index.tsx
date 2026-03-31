  import { FontAwesome } from '@expo/vector-icons';
  import AsyncStorage from '@react-native-async-storage/async-storage';
  import { useRouter } from 'expo-router';
  import { useEffect, useRef, useState } from 'react';
  import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
  import Modal from 'react-native-modal';
  import * as Location from 'expo-location';
  import ToastManager from 'toastify-react-native';
  import JobCard from "../../components/jobcard";
  import { getAllJobs } from '@/service/apis';
  import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
  const innerLogo = require('@/assets/innerlogo.png');

  export default function HomeScreen() {
    const router = useRouter();
    const [userData, setUserData] = useState(null);
    const [selectedLocation, setSelectedLocation] = useState('');
    const [locationSearch, setLocationSearch] = useState('')
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const abortRef = useRef(null);
    const debounceRef = useRef(null);
    const lastQueryRef = useRef('');
    const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
    const [jobs, setJobs] = useState([]);


    console.log("user ka data: ", userData)

    
   useFocusEffect(
  useCallback(() => {
    if (userData?.id) {
      getJobs();
    }
  }, [userData?.id])
);

    const getJobs = async () => {
      try {
        const payload = {
          fields: [],
          conditions: [
            { condition: "company_id", value: userData?.id, type: "equal" },
            { condition: "status", value: "active", type: "equal" }
          ]
        };

        const res = await getAllJobs(payload);

        console.log("sari jobs: ", res.data.data);

        setJobs(res.data.data);

      } catch (error) {
        console.log(error);
      }
    };
 
    const getCurrentLocation = async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          alert('Permission denied');
          return;
        }

        let location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const { latitude, longitude } = location.coords;

        // Reverse geocoding (lat-long → address)
        let address = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (address.length > 0) {
          const place = address[0];
          const fullAddress = [
            place.city,
            place.region,
            place.country
          ].filter(Boolean).join(', ');

          setSelectedLocation(fullAddress);
          setLocationSearch(fullAddress);
          closeModal();
        }
      } catch (error) {
        console.log(error);
      }
    };
    useEffect(() => {
      const getData = async () => {
        try {
          const jsonValue = await AsyncStorage.getItem('user_data');
          setUserData(jsonValue ? JSON.parse(jsonValue) : null);
        } catch (e) {
          console.log(e);
        }
      }
      getData();
    }, []);
    const [isModalVisible, setModalVisible] = useState(false);
    const openModal = () => setModalVisible(true);
    const closeModal = () => setModalVisible(false);
    //   const updateLocation = () => {
    //   if (!locationSearch) return;
    //   setSelectedLocation(locationSearch);
    //   setModalVisible(false);
    // };

    const updateLocation = async () => {
      if (!locationSearch) return;

      setSelectedLocation(locationSearch);

      try {
        await AsyncStorage.setItem('selected_location', locationSearch);
      } catch (e) {
        console.log(e);
      }

      closeModal();
    };
    useEffect(() => {
      if (!locationSearch || locationSearch.length < 2) {
        setSuggestions([]);
        return;
      }

      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(async () => {
        if (lastQueryRef.current === locationSearch) return;
        lastQueryRef.current = locationSearch;
        if (abortRef.current) abortRef.current.abort();
        abortRef.current = new AbortController();

        try {
          setLoading(true);

          const res = await fetch(
            `${NOMINATIM_BASE}/search?q=${encodeURIComponent(locationSearch)}&format=json&addressdetails=1&limit=5&countrycodes=in`,
            {
              signal: abortRef.current.signal,
              headers: {
                Accept: "application/json",
                "User-Agent": "jobstm/1.0 (support@jobstm.co)"
              }
            }
          );

          const text = await res.text();

          let results = [];
          try {
            results = JSON.parse(text);
          } catch {
            console.log("Blocked response:", text);
            setSuggestions([]);
            return;
          }

          const sug = results.map((r) => {
            const addr = r.address || {};
            return {
              id: r.place_id,
              display: r.display_name,
              city: addr.city || addr.town || addr.village || "",
              state: addr.state || "",
              country: addr.country || ""
            };
          });

          setSuggestions(sug);

        } catch (err) {
          if (err.name !== "AbortError") console.log(err);
        } finally {
          setLoading(false);
        }
      }, 500); // ← IMPORTANT: 1 sec minimum

      return () => {
        clearTimeout(debounceRef.current);
        if (abortRef.current) abortRef.current.abort();
      };

    }, [locationSearch]);

    const handleTextChange = async (data) => {
      setLocationSearch(data.trimStart())
      // let res = await axios.get(`https://nominatim.openstreetmap.org/search?q=Kolar&format=json&limit=5`,{
      //   headers: {
      //     'Accept': '*/*',
      //     'User-Agent': 'JobsTM'
      //   }
      // });
      // let res = await fetch(`https://nominatim.openstreetmap.org/search?q=Kolar&format=json&limit=5`, )
      // console.log('err',res)
      // .then((resp)=>{
      //   console.log(resp)
      // }).catch((error)=>{
      //   console.log(error)
      // })
    }
    const selectSuggestion = (item) => {
      setLocationSearch(item.display);
      setSuggestions([]);
    };
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.locationheader} onPress={openModal}>
            <View>
              <FontAwesome name="location-arrow" size={32} />
            </View>
            <View style={{ marginLeft: 8 }}>
              <Text style={{ fontWeight: '700' }}>{selectedLocation ? 'Selected Location' : 'Select Location'}</Text>
              <Text style={styles.locationtext}>{selectedLocation ? selectedLocation : '...'}</Text>
            </View>
          </TouchableOpacity>
          {/* <TouchableOpacity>
            <FontAwesome name="bell" size={24} />
          </TouchableOpacity> */}
        </View>

        <TextInput placeholder="Find jobs" style={styles.search} />
        <Modal isVisible={isModalVisible}
          onBackdropPress={closeModal}>
          <View style={styles.modalDesign}>
            <View style={styles.dragHandle} />

            <Text style={styles.modalHeading}>Select Location</Text>
            <View style={styles.searchBox}>
              <FontAwesome name="search" size={16} color="#666" />
              <TextInput
                style={styles.searchInput}
                onChangeText={handleTextChange}
                value={locationSearch}
                placeholder="Search city, area..."
                placeholderTextColor="#999"
              />
            </View>
            {loading && <Text style={{ textAlign: 'center', marginBottom: 8 }}>Searching...</Text>}
            <FlatList
              data={suggestions}
              keyExtractor={(item, index) => item.id + index}
              style={{ maxHeight: 200 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => selectSuggestion(item)}
                  style={[
                    styles.locationItem,
                    locationSearch === item.display && styles.selectedItem
                  ]}
                >
                  <FontAwesome name="map-marker" size={16} color="#136BAB" />
                  <Text numberOfLines={2} style={styles.locationText}>
                    {item.display}
                  </Text>
                </TouchableOpacity>
              )}
            />
            {!loading && suggestions.length === 0 && locationSearch.length > 1 && (
              <Text style={{ textAlign: 'center', marginTop: 10 }}>
                No locations found
              </Text>
            )}
            <TouchableOpacity onPress={getCurrentLocation} style={styles.currentLocationBtn}>
              <FontAwesome name="location-arrow" size={16} color="#136BAB" />
              <Text style={styles.currentLocationText}>Use Current Location</Text>
            </TouchableOpacity>
            {/* <View style={{ marginBottom: 4 }}>
              <TouchableOpacity onPress={updateLocation} style={styles.locationSelector}>
                <Text style={styles.locationSelectorText}>Save Location</Text>
              </TouchableOpacity>
            </View> */}
            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={updateLocation} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Save Location</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={closeModal} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Discard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.sectionHeader}>
          <Text style={styles.heading}>Your Posted Jobs</Text>

          <TouchableOpacity
            style={styles.inlinePostButton}
            onPress={() => router.push("/postJob")}
          >
            <FontAwesome name="plus" size={14} color="#fff" />
            <Text style={styles.inlinePostButtonText}>Post Job</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <JobCard
              job={{
                ...item,
               
              }}
              onPress={() =>
                router.push({
                  pathname: "/jobdetails",
                  params: {
                    ...item,
                    usertype: userData?.usertype,
                 
                  },
                })
              }
            />
          )}
        />
        <ToastManager />
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: {
      backgroundColor: "#fff",
      padding: 20,
      paddingTop: 60,
      flex: 1
    },
    heading: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 12,
    },
    search: {
      backgroundColor: "#eee",
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12
    },
    locationheader: {
      flexDirection: 'row'
    },
    locationtext: {
      fontSize: 12
    },
    modalDesign: {
      backgroundColor: '#fff',
      padding: 16,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      maxHeight: '80%'
    },
    modalHeading: {
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 10
    },
    primaryButton: {
      backgroundColor: '#136BAB',
      borderRadius: 8,
      paddingVertical: 8,
      paddingHorizontal: 8,
    },
    primaryButtonText: {
      color: '#fff',
      textAlign: 'center',
      fontSize: 18,
      fontWeight: '700'
    },
    secondaryButton: {
      backgroundColor: '#fff',
      borderRadius: 8,
      paddingVertical: 8,
      paddingHorizontal: 8,
      borderColor: '#136BAB',
      // borderWidth: 2,
      borderStyle: 'solid',
      marginLeft: 8
    },
    secondaryButtonText: {
      color: '#136BAB',
      textAlign: 'center',
      fontSize: 18,
      fontWeight: '600'
    },
    input: {
      height: 52,
      borderRadius: 12,
      paddingHorizontal: 12,
      marginBottom: 14,
      backgroundColor: '#EFF2F5'
    },
    locationSelector: {
      borderRadius: 12,
      paddingHorizontal: 25,
      marginBottom: 8,
      paddingVertical: 12,
      backgroundColor: '#EFF2F5'

    },
    locationSelectorText: {
      color: '#136BAB',
      fontSize: 14,
      fontWeight: 800
    },
    profilecontainer: {
      marginTop: 20
    },
    profileholder: {
      height: 160,
      width: 160,
      borderRadius: 80,
      overflow: 'hidden',
      borderWidth: 4,
      borderColor: '#136BAB',
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    photo: {
      height: 160,
      width: 160,
    },
    profileName: {
      textAlign: 'center',
      marginTop: 10,
      fontSize: 24,
      fontWeight: 800
    },
    pageTitle: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    cardTitle: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 28
    },
    cardTitleText: {
      fontSize: 20,
      fontWeight: 800
    },
    cardLink: {
      color: '#136BAB',
      fontWeight: 800,
      marginTop: 4
    },
    chip: {
      color: '#136BAB',
      backgroundColor: '#136BAB44',
      paddingHorizontal: 8,
      borderRadius: 10,
      fontWeight: 600,
      fontSize: 16,
      textTransform: 'capitalize'
    },

    dragHandle: {
      width: 40,
      height: 5,
      backgroundColor: '#ccc',
      borderRadius: 10,
      alignSelf: 'center',
      marginBottom: 10
    },

    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#EFF2F5',
      borderRadius: 12,
      paddingHorizontal: 10,
      marginBottom: 10
    },

    searchInput: {
      flex: 1,
      padding: 10,
      marginLeft: 6
    },

    locationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 10,
      backgroundColor: '#EFF2F5',
      marginBottom: 6
    },

    selectedItem: {
      backgroundColor: '#D6EFFF'
    },

    locationText: {
      marginLeft: 8,
      flex: 1
    },

    currentLocationBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      marginTop: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#136BAB'
    },

    currentLocationText: {
      marginLeft: 6,
      color: '#136BAB',
      fontWeight: '600'
    },

    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 12
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12
    },

    inlinePostButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#136BAB",
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 8
    },

    inlinePostButtonText: {
      color: "#fff",
      marginLeft: 6,
      fontSize: 14,
      fontWeight: "600"
    },
  });
