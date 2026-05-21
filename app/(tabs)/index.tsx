import { NavigationIndependentTree } from '@react-navigation/native';
import { createStackNavigator } from "@react-navigation/stack";
import React from 'react';
import CadastroPlanos from "../../src/screens/CadastroPlanos";
import ChatScreen from '../../src/screens/ChatScreen';
import DadosScreen from "../../src/screens/DadosScreen";
import EditarPlano from "../../src/screens/EditarPlano";
import GameScreen from '../../src/screens/GameScreen';
import HomeScreen from "../../src/screens/HomeScreens";
import LoginScreen from "../../src/screens/LoginScreeen";
import MainHome from "../../src/screens/MainHome";
import NotificacoesScreen from '../../src/screens/NotificacoesScreen';
import PlanosScreen from "../../src/screens/PlanosScreen";
import PreferenciasScreen from '../../src/screens/PreferenciasScreen';
import RegisterUser from "../../src/screens/RegisterUser";
import UserArea from "../../src/screens/UserArea";
import Tabs from "../../Tabs";

export type RootStackParamList = {
  HomeScreen: undefined;
  RegisterUser: undefined;
  LoginScreen: undefined;
  UserArea: undefined;
  MainHome: undefined;
  PlanosScreen: undefined;
  Tabs: undefined;
  DadosScreen: undefined;
  CadastroPlanos: undefined;
  EditarPlano: { plano: any };
  NotificacoesScreen: undefined;
  GameScreen: undefined;
  ChatScreen: undefined;
  PreferenciasScreen: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
    <NavigationIndependentTree>
      <Stack.Navigator
        initialRouteName="HomeScreen"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="RegisterUser" component={RegisterUser} />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="UserArea" component={UserArea} />
        <Stack.Screen name="MainHome" component={MainHome} />
        <Stack.Screen name="PlanosScreen" component={PlanosScreen} />
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="DadosScreen" component={DadosScreen} />
        <Stack.Screen name="CadastroPlanos" component={CadastroPlanos} />
        <Stack.Screen name="EditarPlano" component={EditarPlano} />
        <Stack.Screen name="NotificacoesScreen" component={NotificacoesScreen} />
        <Stack.Screen name="GameScreen" component={GameScreen} />
        <Stack.Screen name="ChatScreen" component={ChatScreen} />
        <Stack.Screen name="PreferenciasScreen" component={PreferenciasScreen} />
      </Stack.Navigator>
    </NavigationIndependentTree>
  );
}

