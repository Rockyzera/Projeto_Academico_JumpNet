import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RootStackParamList } from '../../app/(tabs)/index';

type navigationProp = StackNavigationProp<RootStackParamList, 'HomeScreen'>;

export default function HomeScreen() {
  const navigation = useNavigation<navigationProp>();

  return (
    <View style={styles.container}>
      <Image
        style={styles.logo} 
        source={require('../../assets/images/logo.jpg')} 
      />  

      <Text style={styles.titulo}>JumpNet</Text>
      <Text style={styles.subtitulo}>Conexão de fibra na velocidade da luz.</Text>
    
      <TouchableOpacity 
        style={styles.botaoLogin} 
        onPress={() => navigation.navigate('LoginScreen')}
      >
        <Text style={styles.textoBotaoLogin}>LOGIN</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.botaoRegistro} 
        onPress={() => navigation.navigate('RegisterUser')}
      >
        <Text style={styles.textoBotaoRegistro}>CRIAR CONTA</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A', // Azul profundo
    padding: 20,
  },
  logo: {
    width: 180,   
    height: 180,  
    resizeMode: 'contain',
    marginBottom: 30,
    // Sombra ajustada para o tom Laranja
    shadowColor: "#FF9500",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 10,
  },
  subtitulo: {
    fontSize: 16,
    color: '#E2E8F0',
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 40,
  },
  botaoLogin: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    width: '80%',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FF9500', // Laranja vibrante para borda
    marginBottom: 15,
  },
  textoBotaoLogin: {
    color: '#FFFFFF', 
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  botaoRegistro: {
    backgroundColor: '#FF9500', // Laranja vibrante para preenchimento
    paddingVertical: 15,
    width: '80%',
    borderRadius: 25,
  },
  textoBotaoRegistro: {
    color: '#FFFFFF', 
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  }
});