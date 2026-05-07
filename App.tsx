import React from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import RootStack from "./app/(tabs)/index";

// Importações necessárias
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';

export default function App() {
  // 1. Hook de fontes padrão
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
  });

  // 2. TRUQUE MÁGICO PARA WEB: Injeção de CSS via CDN
  // Isso resolve o erro 404 do Netlify buscando os ícones direto da nuvem
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const styleId = 'expo-vector-icons-web-fix';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.type = 'text/css';
      style.appendChild(document.createTextNode(`
        @font-face {
          font-family: "Ionicons";
          src: url("https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.0/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf") format("truetype");
        }
        @font-face {
          font-family: "MaterialCommunityIcons";
          src: url("https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.0/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf") format("truetype");
        }
      `));
      document.head.appendChild(style);
    }
  }

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF9500" />
      </View>
    );
  }

  return <RootStack />;
}