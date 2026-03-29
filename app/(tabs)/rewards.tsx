import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ToastManager from 'toastify-react-native';
const innerLogo = require('@/assets/innerlogo.png');

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  useEffect(()=>{
    const getData = async ()=>{
      const jsonValue = await AsyncStorage.getItem('user_data');
      setUserData(jsonValue != null ? JSON.parse(jsonValue) : null);
    }
    getData();
  },[]);
  return (
    <View style={styles.container}>
      <Text>Rewards</Text>
      <ToastManager/>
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
});
