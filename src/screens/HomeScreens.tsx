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
        source={require('../../assets/images/logo.png')} 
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
    width: 250,   // Aumentado de 180 para 250
    height: 250,  // Aumentado de 180 para 250
    resizeMode: 'contain',
    marginBottom: 20, // Reduzi um pouco o espaço para o texto subir
    // Efeito de brilho (Glow) reforçado
    shadowColor: "#FF9500",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, // Aumentado para brilhar mais
    shadowRadius: 20,   // Aumentado para espalhar mais o brilho
  },
  titulo: {
    fontSize: 36, // Aumentado levemente para acompanhar a logo
    fontWeight: '900', // Deixei um pouco mais "black"
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 0,
  },
  subtitulo: {
    fontSize: 16,
    color: '#94A3B8', // Mudei para um cinza mais suave (Slate 400)
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 50, // Mais espaço antes dos botões
  },
  botaoLogin: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    width: '80%',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FF9500', 
    marginBottom: 15,
  },
  textoBotaoLogin: {
    color: '#FFFFFF', 
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  botaoRegistro: {
    backgroundColor: '#FF9500', 
    paddingVertical: 15,
    width: '80%',
    borderRadius: 25,
    // Sombra leve no botão para dar profundidade
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  textoBotaoRegistro: {
    color: '#FFFFFF', 
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  }
});