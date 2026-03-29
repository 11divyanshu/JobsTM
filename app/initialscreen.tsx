import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

export default function ModalScreen() {
  const router = useRouter();
  useEffect(()=>{
    setTimeout(()=>{
      router.replace('/authenticator')
    }, 1000)
  },[])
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
