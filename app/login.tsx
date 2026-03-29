import { fetchAccount } from '@/service/apis';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import ToastManager, { Toast } from 'toastify-react-native';
import { Themestyle } from '../constants/theme';
import { auth } from '../firebaseConfig';
const innerLogo = require('../assets/innerlogo.png');

export default function ModalScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const router = useRouter();
  const provider = new GoogleAuthProvider();
  // useEffect(() => {
  // const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     if (user) {
  //       router.replace('/(tabs)')
  //     }
  //   });
  //   return unsubscribe;
  // }, []);
  const handleContinue = () => {
    if (email != '' && password != '') {
      signInWithEmailAndPassword(auth, email, password).then((user) => {
        Toast.show({
          type: 'success',
          text1: 'Login Successfull',
          position: 'bottom',
          autoHide: true,
          onHide: async () => {
            let fetchdata = await fetchAccount({
              "fields": [],
              "conditions": [{ "condition": "uid", "value": user.user.uid, "type": "equal" }]
            })
            let userData = fetchdata.data.data[0];
            console.log("FETCH DATA:", fetchdata.data.data);
console.log("USER DATA:", userData);
console.log("TYPE:", userData?.usertype);
            await AsyncStorage.setItem('user_data', JSON.stringify(userData));
            if (userData.usertype === 'user') {
              router.replace('/(tabs)');
            } else if (userData.usertype === 'company') {
              router.replace('/(companyTabs)');
            } else {
              router.replace('/welcome');
            }
          }
        })
      }).catch((error) => {
        console.log(error.code)
      })
    }
    // Toast.show({
    //   type: 'error',
    //   text1: 'Main message',
    //   position: 'bottom',
    //   autoHide: true,
    //   // onHide: () => console.log('Toast hidden'),
    // })
  }
  return (
    <ScrollView style={{ backgroundColor: "#fff", flex: 1 }}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity onPress={() => {
          router.back()
        }}>
          <FontAwesome name="chevron-left" size={24} />
        </TouchableOpacity>
        <Image source={innerLogo} style={styles.logo}></Image>
        <Text style={Themestyle.heading}>Welcome! 👋</Text>
        <Text style={Themestyle.subheading}>Continue with your account</Text>
        <Text style={Themestyle.label}>Email ID</Text>
        <TextInput
          style={Themestyle.input}
          onChangeText={setEmail}
          value={email}
          placeholder="Enter your Email ID"
        />
        <Text style={Themestyle.label}>Password</Text>
        <TextInput
          style={Themestyle.input}
          onChangeText={setPassword}
          value={password}
          placeholder="Enter your password"
        />
        <TouchableOpacity style={{ ...Themestyle.primaryButton, marginTop: 20 }} onPress={handleContinue}>
          <Text style={Themestyle.primaryButtonText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={Themestyle.secondaryButton} onPress={() => { router.navigate('/register') }}>
          <Text style={Themestyle.secondaryButtonText}>Create New Account</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
      <ToastManager />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 60,
    flex: 1
  },
  logo: {
    height: 26.2,
    width: 110.8,
    marginTop: 20,
    marginBottom: 20
  },
  separator: {
    paddingTop: 32,
    paddingBottom: 42,
  },
  separatorText: {
    textAlign: 'center',
    color: '#777',
    fontSize: 18,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
