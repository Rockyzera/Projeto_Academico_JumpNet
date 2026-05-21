import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { onValue, ref, update } from "firebase/database";
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database } from "../services/connectionFirebase";

// Importando o PNG local para o ícone de plano (pode usar o do foguete ou outro de sua preferência)
const planoIcon = require('../../assets/images/rocket.png'); 

export default function DadosScreen() {
    const navigation = useNavigation<any>();
    const [userData, setUserData] = useState({ nome: "", telefone: "", plano: "" });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const user = auth.currentUser;

    useEffect(() => {
        if (user) {
            const userRef = ref(database, `users/${user.uid}`);
            
            const unsubscribe = onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    setUserData({
                        nome: data.name || data.nome || "", 
                        telefone: data.cellphone || "",
                        plano: data.planoNome || "Nenhum plano ativo"
                    });
                }
                setLoading(false);
            });
            return () => unsubscribe();
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        try {
            const userRef = ref(database, `users/${user.uid}`);
            await update(userRef, {
                name: userData.nome,    
                cellphone: userData.telefone 
            });
            setIsEditing(false);
            Alert.alert("Sucesso", "Dados atualizados com sucesso!");
        } catch (error) {
            Alert.alert("Erro", "Não foi possível atualizar.");
        }
    };

    if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#FF9500" /></View>;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Dados Pessoais</Text>
                <TouchableOpacity onPress={() => isEditing ? handleSave() : setIsEditing(true)}>
                    <Text style={{color: '#FF9500', fontWeight: 'bold', fontSize: 16}}>
                        {isEditing ? "SALVAR" : "EDITAR"}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.infoCard}>
                    <Text style={styles.label}>NOME COMPLETO</Text>
                    {isEditing ? (
                        <TextInput 
                            style={styles.input} 
                            value={userData.nome} 
                            placeholderTextColor="#94A3B8"
                            onChangeText={(text) => setUserData({...userData, nome: text})} 
                        />
                    ) : (
                        <Text style={styles.value}>{userData.nome || "Não informado"}</Text>
                    )}
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.label}>TELEFONE / WHATSAPP</Text>
                    {isEditing ? (
                        <TextInput 
                            style={styles.input} 
                            value={userData.telefone} 
                            placeholderTextColor="#94A3B8"
                            keyboardType="phone-pad"
                            onChangeText={(text) => setUserData({...userData, telefone: text})} 
                        />
                    ) : (
                        <Text style={styles.value}>{userData.telefone || "Não informado"}</Text>
                    )}
                </View>

                {/* CAMPO DE PLANO ATUAL USANDO PNG LOCAL */}
                <View style={[styles.infoCard, { borderColor: '#FF9500', borderWidth: 1.5, opacity: 0.9 }]}>
                    <Text style={styles.label}>PLANO DE INTERNET ATUAL</Text>
                    <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}>
                        <Image 
                            source={planoIcon} 
                            style={{ width: 24, height: 24, marginRight: 12, tintColor: '#FF9500' }} 
                            resizeMode="contain"
                        />
                        <Text style={[styles.value, {fontWeight: 'bold', flex: 1}]}>{userData.plano}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
    content: { padding: 20, marginTop: 20 },
    infoCard: { backgroundColor: '#1E293B', padding: 20, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
    label: { color: '#FF9500', fontSize: 12, fontWeight: 'bold', marginBottom: 8 },
    value: { color: '#FFFFFF', fontSize: 18 },
    input: { color: '#FFFFFF', fontSize: 18, borderBottomWidth: 1, borderBottomColor: '#FF9500', paddingVertical: 5 },
    loadingContainer: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' }
});