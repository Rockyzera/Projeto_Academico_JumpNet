import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import MainHome from "./src/screens/MainHome";
import PlanosScreen from "./src/screens/PlanosScreen";
import UserArea from "./src/screens/UserArea";

const Tab = createBottomTabNavigator();

export default function MyTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        
        tabBarShowLabel: false, 
        
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Planos') {
            iconName = focused ? 'card' : 'card-outline';
          } else if (route.name === 'Config') {
            iconName = focused ? 'settings' : 'settings-outline';
          } else {
            iconName = 'help-circle-outline';
          }

          // Aumentei um pouco o size (de size para size + 2) para os ícones preencherem melhor o espaço sem texto
          return <Ionicons name={iconName} size={size + 2} color={color} />;
        },

        tabBarActiveTintColor: '#FF9500', 
        tabBarInactiveTintColor: '#94A3B8', 
        
        tabBarStyle: {
          backgroundColor: '#0F172A',
          borderTopColor: '#1E293B',
          height: 60, // Altura reduzida levemente para combinar com a ausência de texto
          paddingBottom: 0, // Removido o padding inferior para centralizar o ícone verticalmente
        },
        headerStyle: {
          backgroundColor: '#0F172A',
        },
        headerTintColor: '#FFFFFF',
      })}
    >
      <Tab.Screen name="Home" component={MainHome} /> 
      <Tab.Screen name="Planos" component={PlanosScreen} />
      <Tab.Screen name="Config" component={UserArea} />
    </Tab.Navigator>
  );
}