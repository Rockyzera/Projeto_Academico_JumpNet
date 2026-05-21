import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { onValue, push, ref, set, update } from "firebase/database";
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database } from "../services/connectionFirebase";

export default function NotificacoesScreen() {
    const navigation = useNavigation();
    const [notificacoes, setNotificacoes] = useState<any[]>([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    
    const [titulo, setTitulo] = useState('');
    const [mensagem, setMensagem] = useState('');

    // SEU UID ATUALIZADO
    const adminUIDs = ["8gemiI1TXaWth3Cw5qzAiAIbJJq1"];

    useEffect(() => {
        const user = auth.currentUser;
        
        // Verifica se é admin e limpa a bolinha
        if (user && adminUIDs.includes(user.uid)) {
            setIsAdmin(true);
            update(ref(database, 'admin'), { nova_notificacao: false })
                .catch(err => console.log("Erro ao limpar badge:", err));
        }

        // Escuta as mensagens
        const notifRef = ref(database, 'admin/mensagens');
        const unsubscribe = onValue(notifRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const lista = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                })).reverse();
                setNotificacoes(lista);
            }
        });

        return () => unsubscribe();
    }, []);

    const handlePublicar = async () => {
        if (!titulo || !mensagem) {
            Alert.alert("Atenção", "Por favor, preencha todos os campos.");
            return;
        }

        try {
            const novaRef = push(ref(database, 'admin/mensagens'));
            await set(novaRef, {
                titulo,
                mensagem,
                data: new Date().toLocaleDateString('pt-BR'),
                hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });

            // Avisa os outros usuários (ativa a bolinha no menu deles)
            await update(ref(database, 'admin'), { nova_notificacao: true });

            setModalVisible(false);
            setTitulo('');
            setMensagem('');
            Alert.alert("Sucesso", "A notificação foi publicada!");
        } catch (error) {
            Alert.alert("Erro", "Falha na permissão do Firebase.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* CABEÇALHO */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                </TouchableOpacity>
                
                <Text style={styles.headerTitle}>Central de Avisos</Text>
                
                {isAdmin ? (
                    <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.adminButton}>
                        <Ionicons name="add-circle" size={30} color="#FF9500" />
                    </TouchableOpacity>
                ) : (
                    <View style={{ width: 40 }} />
                )}
            </View>

            {/* LISTA DE MENSAGENS */}
            <FlatList
                data={notificacoes}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 20 }}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="mail-open-outline" size={50} color="#334155" />
                        <Text style={styles.emptyText}>Nenhuma notificação por enquanto.</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>SISTEMA</Text>
                            </View>
                            <Text style={styles.cardDate}>{item.data} às {item.hora || '--:--'}</Text>
                        </View>
                        <Text style={styles.cardTitle}>{item.titulo}</Text>
                        <Text style={styles.cardBody}>{item.mensagem}</Text>
                    </View>
                )}
            />

            {/* MODAL PARA O ADMIN CRIAR MENSAGEM */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nova Notificação</Text>
                            <Ionicons name="megaphone" size={24} color="#FF9500" />
                        </View>

                        <TextInput 
                            style={styles.input} 
                            placeholder="Título da Notificação" 
                            placeholderTextColor="#94A3B8"
                            value={titulo}
                            onChangeText={setTitulo}
                        />
                        
                        <TextInput 
                            style={[styles.input, { height: 120 }]} 
                            placeholder="Escreva a mensagem aqui..." 
                            placeholderTextColor="#94A3B8"
                            multiline
                            numberOfLines={4}
                            value={mensagem}
                            onChangeText={setMensagem}
                        />

                        <View style={styles.modalFooter}>
                            <TouchableOpacity 
                                style={[styles.btn, { backgroundColor: '#334155' }]} 
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.btnText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={[styles.btn, { backgroundColor: '#FF9500' }]} 
                                onPress={handlePublicar}
                            >
                                <Text style={styles.btnText}>Publicar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
        paddingVertical: 15,
        borderBottomWidth: 1, 
        borderBottomColor: '#1E293B',
        backgroundColor: '#0F172A'
    },
    backButton: { padding: 5 },
    adminButton: { padding: 5 },
    headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    
    card: { 
        backgroundColor: '#1E293B', 
        padding: 18, 
        borderRadius: 15, 
        marginBottom: 15, 
        borderLeftWidth: 5, 
        borderLeftColor: '#FF9500',
        elevation: 3
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    tag: { backgroundColor: '#334155', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
    tagText: { color: '#FF9500', fontSize: 9, fontWeight: '900' },
    cardDate: { color: '#64748B', fontSize: 11 },
    cardTitle: { color: '#FFF', fontSize: 17, fontWeight: 'bold' },
    cardBody: { color: '#94A3B8', fontSize: 14, marginTop: 8, lineHeight: 20 },
    
    emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
    emptyText: { color: '#475569', marginTop: 15, fontSize: 15 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#1E293B', width: '90%', padding: 25, borderRadius: 20, borderWidth: 1, borderColor: '#334155' },
    modalHeader: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginRight: 10 },
    input: { 
        backgroundColor: '#0F172A', 
        color: '#FFF', 
        padding: 15, 
        borderRadius: 10, 
        marginBottom: 15, 
        borderWidth: 1, 
        borderColor: '#334155',
        textAlignVertical: 'top' 
    },
    modalFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    btn: { padding: 15, borderRadius: 12, width: '48%', alignItems: 'center' },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});