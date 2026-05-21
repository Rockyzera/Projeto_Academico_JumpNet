import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function PreferenciasScreen() {
    const navigation = useNavigation();

    // Estados das preferências
    const [darkMode, setDarkMode] = useState(true);
    const [notifications, setNotifications] = useState(true);
    const [autoTest, setAutoTest] = useState(false);
    const [highPrecision, setHighPrecision] = useState(true);

    const SettingItem = ({ icon, label, description, value, onValueChange, type = 'switch' }: any) => (
        <View style={styles.settingCard}>
            <View style={styles.settingLeft}>
                <View style={styles.iconBg}>
                    <Ionicons name={icon} size={22} color="#FF9500" />
                </View>
                <View style={styles.settingTexts}>
                    <Text style={styles.settingLabel}>{label}</Text>
                    <Text style={styles.settingDescription}>{description}</Text>
                </View>
            </View>
            
            {type === 'switch' && (
                <Switch
                    trackColor={{ false: '#334155', true: 'rgba(255, 149, 0, 0.3)' }}
                    thumbColor={value ? '#FF9500' : '#94A3B8'}
                    ios_backgroundColor="#334155"
                    onValueChange={onValueChange}
                    value={value}
                />
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Preferências</Text>
                <View style={{ width: 26 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                
                <Text style={styles.sectionTitle}>Aparência</Text>
                <SettingItem 
                    icon="moon-outline" 
                    label="Modo Escuro" 
                    description="Reduz o cansaço visual à noite"
                    value={darkMode}
                    onValueChange={setDarkMode}
                />

                <Text style={styles.sectionTitle}>Alertas</Text>
                <SettingItem 
                    icon="notifications-outline" 
                    label="Notificações Push" 
                    description="Avisar sobre instabilidades na rede"
                    value={notifications}
                    onValueChange={setNotifications}
                />

                <Text style={styles.sectionTitle}>Diagnóstico</Text>
                <SettingItem 
                    icon="timer-outline" 
                    label="Teste Automático" 
                    description="Executar teste ao abrir o app"
                    value={autoTest}
                    onValueChange={setAutoTest}
                />
                <SettingItem 
                    icon="analytics-outline" 
                    label="Alta Precisão" 
                    description="Consome mais dados para maior detalhe"
                    value={highPrecision}
                    onValueChange={setHighPrecision}
                />

                <TouchableOpacity 
                    style={styles.saveButton} 
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.saveButtonText}>CONCLUÍDO</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        paddingHorizontal: 20, 
        paddingBottom: 20, 
        paddingTop: Platform.OS === 'android' ? 45 : 10,
        borderBottomWidth: 1, 
        borderBottomColor: '#1E293B' 
    },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
    backBtn: { padding: 5 },
    content: { padding: 20 },
    sectionTitle: { 
        color: '#FF9500', 
        fontSize: 12, 
        fontWeight: 'bold', 
        marginBottom: 15, 
        marginTop: 20,
        textTransform: 'uppercase',
        letterSpacing: 1
    },
    settingCard: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        backgroundColor: '#1E293B',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#334155'
    },
    settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    iconBg: { 
        width: 40, 
        height: 40, 
        backgroundColor: 'rgba(255, 149, 0, 0.1)', 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center',
        marginRight: 15
    },
    settingTexts: { flex: 1 },
    settingLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
    settingDescription: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
    saveButton: {
        backgroundColor: '#FF9500',
        padding: 18,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 20
    },
    saveButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }
});