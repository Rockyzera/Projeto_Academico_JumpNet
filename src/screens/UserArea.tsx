import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
// Renomeando os refs para evitar conflitos
import { ref as dbRef, onValue, update } from "firebase/database";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import React, { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database, storage } from "../services/connectionFirebase";

export default function UserArea() {
    const navigation = useNavigation<any>();
    const [nomeUsuario, setNomeUsuario] = useState("Carregando...");
    const [fotoPerfil, setFotoPerfil] = useState('https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400');
    const [loading, setLoading] = useState(true);
    const user = auth.currentUser;

    // 1. Carregar dados do usuário ao abrir a tela
    useEffect(() => {
        if (user) {
            const userRef = dbRef(database, `users/${user.uid}`);
            const unsubscribe = onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    setNomeUsuario(data.nome || data.name || "Usuário JumpNet");
                    if (data.fotoUrl) {
                        setFotoPerfil(data.fotoUrl);
                    }
                } else {
                    setNomeUsuario("Usuário");
                }
                setLoading(false);
            }, (error) => {
                console.error("Erro no Firebase Realtime:", error);
                setLoading(false);
            });

            return () => unsubscribe();
        } else {
            setLoading(false);
        }
    }, [user]);

    // 2. Função para selecionar imagem da galeria
    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert("Permissão negada", "Precisamos de acesso às suas fotos para mudar o avatar.");
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5, 
        });

        if (!result.canceled) {
            uploadImage(result.assets[0].uri);
        }
    };

    // 3. Função para fazer upload no Firebase Storage e salvar link no Database
    const uploadImage = async (uri: string) => {
        if (!user) return;
        setLoading(true);

        try {
            // Converter imagem para Blob
            const response = await fetch(uri);
            const blob = await response.blob();

            // Usando storageRef explicitamente para o Storage
            const fileRef = storageRef(storage, `avatars/${user.uid}.jpg`);

            // Upload do arquivo
            await uploadBytes(fileRef, blob);

            // Pegar URL pública
            const photoUrl = await getDownloadURL(fileRef);

            // Usando dbRef explicitamente para o Database
            const userDbRef = dbRef(database, `users/${user.uid}`);
            await update(userDbRef, {
                fotoUrl: photoUrl
            });

            setFotoPerfil(photoUrl);
            Alert.alert("Sucesso", "Foto de perfil atualizada!");

        } catch (error) {
            console.error("Erro no upload:", error);
            Alert.alert("Erro", "Falha ao enviar a imagem para o servidor.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigation.replace('LoginScreen');
        } catch (error) {
            Alert.alert("Erro", "Não foi possível sair da conta.");
        }
    };

    const MenuItem = ({ icon, label, onPress }: any) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={styles.menuLeft}>
                <Ionicons name={icon} size={22} color="#FF9500" />
                <Text style={styles.menuLabel}>{label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color="#FF9500" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: fotoPerfil }}
                            style={styles.avatar}
                        />
                        <TouchableOpacity style={styles.editBadge} onPress={pickImage}>
                            <Ionicons name="camera" size={16} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.userName}>{nomeUsuario}</Text>
                    <Text style={styles.userEmail}>{user?.email || "email@exemplo.com"}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Minha Conta</Text>
                    <View style={styles.menuCard}>
                        <MenuItem icon="person-outline" label="Dados Pessoais" onPress={() => navigation.navigate('DadosScreen')} />
                        <MenuItem icon="shield-checkmark-outline" label="Segurança" onPress={() => { }} />
                        <MenuItem icon="notifications-outline" label="Notificações" onPress={() => { }} />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Configurações</Text>
                    <View style={styles.menuCard}>
                        <MenuItem icon="settings-outline" label="Preferências" onPress={() => { }} />
                        <MenuItem icon="help-circle-outline" label="Suporte" onPress={() => { }} />
                        <MenuItem icon="information-circle-outline" label="Sobre a JumpNet" onPress={() => { }} />
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <MaterialCommunityIcons name="logout" size={20} color="#FF6B6B" />
                    <Text style={styles.logoutText}>Sair da Conta</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>Versão 1.0.2</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { alignItems: 'center', paddingVertical: 40 },
    avatarContainer: { position: 'relative', marginBottom: 15 },
    avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#FF9500' },
    editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#FF9500', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0F172A' },
    userName: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
    userEmail: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
    section: { paddingHorizontal: 20, marginBottom: 25 },
    sectionTitle: { color: '#FF9500', fontSize: 13, fontWeight: 'bold', marginBottom: 10, marginLeft: 5, textTransform: 'uppercase' },
    menuCard: { backgroundColor: '#1E293B', borderRadius: 15, overflow: 'hidden' },
    menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#334155' },
    menuLeft: { flexDirection: 'row', alignItems: 'center' },
    menuLabel: { color: '#FFFFFF', fontSize: 16, marginLeft: 15 },
    logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10, padding: 15 },
    logoutText: { color: '#FF6B6B', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
    versionText: { textAlign: 'center', color: '#475569', fontSize: 12, marginBottom: 30 }
});