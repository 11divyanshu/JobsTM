import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { auth } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ModalScreen() {
  const router = useRouter();
  
  useEffect(() => {
  const checkUser = async () => {
    const user = auth.currentUser;

    if (user) {
      const storedUser = await AsyncStorage.getItem('user_data');

      if (storedUser) {
        const userData = JSON.parse(storedUser);

        if (userData.usertype === 'company') {
          router.replace('/(companyTabs)');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        router.replace('/welcome');
      }
    } else {
      router.replace('/welcome');
    }
  };

  setTimeout(checkUser, 1000);
}, []);
  return (
    <View style={styles.container}>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'baseline',
    backgroundColor: "#fff"
  },
});
