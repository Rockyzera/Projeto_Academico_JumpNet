import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { ref as dbRef, onValue, update } from "firebase/database";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database, storage } from "../services/connectionFirebase";

export default function UserArea() {
    const navigation = useNavigation<any>();
    const [nomeUsuario, setNomeUsuario] = useState("Carregando...");
    const [fotoPerfil, setFotoPerfil] = useState('https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400');
    const [loading, setLoading] = useState(true);
    
    // Modais
    const [modalVisible, setModalVisible] = useState(false);
    const [supportVisible, setSupportVisible] = useState(false);
    const [aboutVisible, setAboutVisible] = useState(false);
    const [novaSenha, setNovaSenha] = useState('');
    const [hasNotification, setHasNotification] = useState(false);
    
    const user = auth.currentUser;

    // --- ESCUTAS DO FIREBASE ---
    useEffect(() => {
        const notificationRef = dbRef(database, 'admin/nova_notificacao');
        const unsubscribe = onValue(notificationRef, (snapshot) => {
            setHasNotification(snapshot.val() === true);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (user) {
            const userRef = dbRef(database, `users/${user.uid}`);
            const unsubscribe = onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    setNomeUsuario(data.name || data.nome || "Usuário JumpNet");
                    if (data.fotoUrl) setFotoPerfil(data.fotoUrl);
                }
                setLoading(false);
            });
            return () => unsubscribe();
        }
    }, [user]);

    // --- HANDLERS ---
    const handleConfirmarSenha = () => {
        if (novaSenha.length >= 6) {
            setModalVisible(false);
            setNovaSenha('');
            Alert.alert("Sucesso", "Senha alterada localmente!");
        } else {
            Alert.alert("Erro", "Mínimo 6 caracteres.");
        }
    };

    const handleLogout = async () => {
        try { await auth.signOut(); navigation.replace('LoginScreen'); } 
        catch (error) { Alert.alert("Erro", "Falha ao sair."); }
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.2,
        });
        if (!result.canceled) uploadImage(result.assets[0].uri);
    };

    const uploadImage = async (uri: string) => {
        if (!user) return;
        setLoading(true);
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            const fileRef = storageRef(storage, `avatars/${user.uid}.jpg`);
            await uploadBytes(fileRef, blob);
            const photoUrl = await getDownloadURL(fileRef);
            await update(dbRef(database, `users/${user.uid}`), { fotoUrl: photoUrl });
            setFotoPerfil(photoUrl);
        } catch (error) { console.error(error); } 
        finally { setLoading(false); }
    };

    const MenuItem = ({ icon, label, onPress, showBadge, subLabel }: any) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={styles.menuLeft}>
                <Ionicons name={icon} size={22} color="#FF9500" />
                <View style={{ marginLeft: 15 }}>
                    <Text style={styles.menuLabel}>{label}</Text>
                    {subLabel && <Text style={styles.menuSubLabel}>{subLabel}</Text>}
                </View>
                {showBadge && <View style={styles.innerBadge} />}
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            
            {/* MODAL DE SEGURANÇA */}
            <Modal animationType="fade" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Segurança</Text>
                        <TextInput 
                            style={styles.modalInput} 
                            placeholder="Nova senha" 
                            placeholderTextColor="#94A3B8" 
                            secureTextEntry 
                            value={novaSenha} 
                            onChangeText={setNovaSenha} 
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#334155' }]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.buttonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#FF9500' }]} onPress={handleConfirmarSenha}>
                                <Text style={styles.buttonText}>Salvar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* MODAL DE SUPORTE */}
            <Modal animationType="slide" transparent visible={supportVisible} onRequestClose={() => setSupportVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Suporte JumpNet</Text>
                        <View style={styles.supportInfo}>
                            <TouchableOpacity style={styles.supportItem} onPress={() => Linking.openURL('mailto:suporte@jumpnet.com')}>
                                <Ionicons name="mail-outline" size={20} color="#FF9500" />
                                <Text style={styles.supportText}>suporte@jumpnet.com</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.supportItem} onPress={() => Linking.openURL('tel:0800123456')}>
                                <Ionicons name="call-outline" size={20} color="#FF9500" />
                                <Text style={styles.supportText}>0800 123 456</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.chatButton} onPress={() => { setSupportVisible(false); navigation.navigate('ChatScreen'); }}>
                            <Ionicons name="chatbubbles-outline" size={24} color="#FFF" />
                            <Text style={styles.chatButtonText}>Falar com o Assistente</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setSupportVisible(false)}>
                            <Text style={styles.closeBtnText}>Fechar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* MODAL SOBRE A JUMPNET */}
            <Modal animationType="fade" transparent visible={aboutVisible} onRequestClose={() => setAboutVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.aboutHeader}>
                            <Ionicons name="rocket-sharp" size={50} color="#FF9500" />
                            <Text style={styles.aboutTitle}>JumpNet</Text>
                            <Text style={styles.aboutVersion}>Versão 1.2.0</Text>
                        </View>
                        
                        <View style={styles.aboutBody}>
                            <Text style={styles.aboutText}>
                                A JumpNet é uma plataforma inovadora focada em diagnóstico e alta performance de conectividade.
                            </Text>
                            <Text style={styles.aboutDescription}>
                                Nossa missão é garantir que você tenha total controle sobre sua rede, oferecendo ferramentas precisas para monitorar velocidade, latência e estabilidade em tempo real.
                            </Text>
                        </View>
                        <View style={styles.divider} />
                        <TouchableOpacity style={styles.modalFullButton} onPress={() => setAboutVisible(false)}>
                            <Text style={styles.buttonText}>Fechar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: fotoPerfil }} style={styles.avatar} />
                        <TouchableOpacity style={styles.editBadge} onPress={pickImage}>
                            <Ionicons name="camera" size={16} color="#000" />
                        </TouchableOpacity>
                    </View>
                    {/* Removido o easter egg (onLongPress) para ser um acesso comum */}
                    <Text style={styles.userName}>{nomeUsuario}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                </View>

                {/* --- SEÇÃO MINIGAMES --- */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>MiniGames</Text>
                    <View style={styles.menuCard}>
                        <MenuItem 
                            icon="game-controller-outline" 
                            label="Rocket Space" 
                            subLabel="Desvie dos asteroides e bata recordes!"
                            onPress={() => navigation.navigate('GameScreen')} 
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Minha Conta</Text>
                    <View style={styles.menuCard}>
                        <MenuItem icon="person-outline" label="Dados Pessoais" onPress={() => navigation.navigate('DadosScreen')} />
                        <MenuItem icon="shield-checkmark-outline" label="Segurança" onPress={() => setModalVisible(true)} />
                        <MenuItem icon="notifications-outline" label="Notificações" onPress={() => navigation.navigate('NotificacoesScreen')} showBadge={hasNotification} />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Configurações</Text>
                    <View style={styles.menuCard}>
                        <MenuItem icon="settings-outline" label="Preferências" onPress={() => navigation.navigate('PreferenciasScreen')} />
                        <MenuItem icon="help-circle-outline" label="Suporte" onPress={() => setSupportVisible(true)} />
                        <MenuItem icon="information-circle-outline" label="Sobre a JumpNet" onPress={() => setAboutVisible(true)} />
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Image source={require('../../assets/images/logout.png')} style={{ width: 20, height: 20, tintColor: '#FF6B6B' }} />
                    <Text style={styles.logoutText}>Sair da Conta</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>Versão 1.2.0</Text>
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
    menuLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
    menuSubLabel: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
    logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10, padding: 15 },
    logoutText: { color: '#FF6B6B', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
    versionText: { textAlign: 'center', color: '#475569', fontSize: 12, marginBottom: 30 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#1E293B', width: '85%', padding: 25, borderRadius: 20, borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
    modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
    modalInput: { backgroundColor: '#0F172A', color: '#FFF', borderRadius: 10, padding: 15, marginBottom: 20, width: '100%', borderWidth: 1, borderColor: '#334155' },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
    modalButton: { padding: 12, borderRadius: 10, width: '48%', alignItems: 'center' },
    modalFullButton: { backgroundColor: '#FF9500', padding: 15, borderRadius: 12, width: '100%', alignItems: 'center' },
    buttonText: { color: '#FFF', fontWeight: 'bold' },
    supportInfo: { width: '100%', marginBottom: 15 },
    supportItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F172A', padding: 15, borderRadius: 12, marginBottom: 10 },
    supportText: { color: '#FFF', marginLeft: 12, fontSize: 14 },
    chatButton: { backgroundColor: '#FF9500', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, borderRadius: 12, width: '100%', marginBottom: 15 },
    chatButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
    closeBtn: { padding: 5 },
    closeBtnText: { color: '#94A3B8', fontSize: 14 },
    aboutHeader: { alignItems: 'center', marginBottom: 20 },
    aboutTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
    aboutVersion: { color: '#FF9500', fontSize: 12, fontWeight: 'bold' },
    aboutBody: { marginBottom: 25 },
    aboutText: { color: '#E2E8F0', fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
    aboutDescription: { color: '#94A3B8', fontSize: 14, textAlign: 'center', lineHeight: 20 },
    divider: { height: 1, backgroundColor: '#334155', width: '100%', marginBottom: 20 },
    innerBadge: { backgroundColor: '#FF3B30', width: 8, height: 8, borderRadius: 4, marginLeft: 8, alignSelf: 'center' }
});