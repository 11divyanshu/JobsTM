import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Themestyle } from '../constants/theme';
import { auth } from '../firebaseConfig';
const innerLogo = require('../assets/innerlogo.png');

export default function ModalScreen() {
  const router = useRouter();
  const provider = new GoogleAuthProvider();
  const googleSignin = ()=>{
    signInWithPopup(auth, provider)
    .then((result) => {
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential.accessToken;
      const user = result.user;
      console.log('token', token);
      console.log('user', user);
    }).catch((error) => {
      const errorCode = error.code;
      console.log('error', errorCode)
    });
  }
  return (
    <View style={styles.container}>
      <View style={styles.viewarea}>
        <Image source={innerLogo} style={styles.logo}></Image>
        <Text style={Themestyle.heading}>Welcome! 👋</Text>
        <Text style={Themestyle.subheading}>Lets get started</Text>
        <TouchableOpacity style={Themestyle.primaryButton} onPress={()=>{
          router.navigate('/login')
        }}>
          <Text style={Themestyle.primaryButtonText}>Login/Register</Text>
        </TouchableOpacity>
        <TouchableOpacity style={Themestyle.secondaryButton} onPress={()=>{
          router.navigate('/logincompany')
        }}>
          <Text style={Themestyle.secondaryButtonText}>Continue as Business</Text>
        </TouchableOpacity>
        <View style={styles.separator}>
          <Text style={styles.separatorText}>or sign-up via social media</Text>
        </View>
        <TouchableOpacity style={Themestyle.greyButton} onPress={googleSignin}>
          <Text style={Themestyle.greyButtonText}><FontAwesome name="google" size={24} />  continue with Google</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'baseline',
    backgroundColor: "#136BAB"
  },
  viewarea: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    width: "100%",
    borderTopRightRadius: 80,
    position: "absolute",
    bottom: 0,
    left: 0
  },
  logo: {
    height: 26.2,
    width: 110.8,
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
