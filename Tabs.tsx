import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { onValue, ref } from "firebase/database";
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { database } from "./src/services/connectionFirebase";

import ChatScreen from "./src/screens/ChatScreen";
import MainHome from "./src/screens/MainHome";
import PlanosScreen from "./src/screens/PlanosScreen";
import UserArea from "./src/screens/UserArea";

const Tab = createBottomTabNavigator();

export default function MyTabs() {
    const [hasNotification, setHasNotification] = useState(false);

    // ESCUTA O ADMIN NO FIREBASE
    useEffect(() => {
        const notificationRef = ref(database, 'admin/nova_notificacao');
        const unsubscribe = onValue(notificationRef, (snapshot) => {
            const data = snapshot.val();
            setHasNotification(data === true);
        });
        return () => unsubscribe();
    }, []);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarShowLabel: false,
                
                tabBarIcon: ({ focused, color, size }) => {
                    const iconSize = size + 6; 
                    let iconContent;

                    if (route.name === 'Chat') {
                        iconContent = (
                            <View>
                                <Image 
                                    source={require('./assets/images/live-chat.png')} 
                                    style={{ width: iconSize + 4, height: iconSize + 4, tintColor: color }} 
                                    resizeMode="contain"
                                />
                                {hasNotification && (
                                    <View style={styles.badge} />
                                )}
                            </View>
                        );
                    } else if (route.name === 'Config') {
                        iconContent = (
                            <View>
                                <Ionicons 
                                    name={focused ? 'settings' : 'settings-outline'} 
                                    size={iconSize} 
                                    color={color} 
                                />
                                {hasNotification && (
                                    <View style={styles.badge} />
                                )}
                            </View>
                        );
                    } else {
                        let iconName: keyof typeof Ionicons.glyphMap;
                        if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                        else if (route.name === 'Planos') iconName = focused ? 'card' : 'card-outline';
                        else iconName = 'help-circle-outline';

                        iconContent = <Ionicons name={iconName} size={iconSize} color={color} />;
                    }

                    return (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 12 }}>
                            {iconContent}
                        </View>
                    );
                },

                tabBarActiveTintColor: '#FF9500', 
                tabBarInactiveTintColor: '#94A3B8', 
                tabBarStyle: { 
                    backgroundColor: '#0F172A', 
                    borderTopColor: '#1E293B', 
                    height: 65 
                },
            })}
        >
            <Tab.Screen name="Home" component={MainHome} /> 
            <Tab.Screen name="Planos" component={PlanosScreen} />
            <Tab.Screen name="Chat" component={ChatScreen} /> 
            <Tab.Screen name="Config" component={UserArea} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    badge: {
        position: 'absolute',
        right: -4,
        top: -2,
        backgroundColor: '#FF3B30', 
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#0F172A', 
    }
});