import { createStackNavigator } from "@react-navigation/stack";
import React from 'react';
import CadastroPlanos from "../../src/screens/CadastroPlanos";
import DadosScreen from "../../src/screens/DadosScreen";
import EditarPlano from "../../src/screens/EditarPlano";
import HomeScreen from "../../src/screens/HomeScreens";
import LoginScreen from "../../src/screens/LoginScreeen";
import MainHome from "../../src/screens/MainHome";
import PlanosScreen from "../../src/screens/PlanosScreen";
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
  EditarPlano: undefined;

};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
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
      <Stack.Screen name="DadosScreen" component={DadosScreen}/>
      <Stack.Screen name="CadastroPlanos" component={CadastroPlanos}/>
       <Stack.Screen name="EditarPlano" component={EditarPlano}/>
    </Stack.Navigator>
  );
}