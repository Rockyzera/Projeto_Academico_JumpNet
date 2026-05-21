import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { onValue, ref, remove, update } from "firebase/database";
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, database } from "../services/connectionFirebase";

export default function PlanosScreen() {
    const navigation = useNavigation<any>();
    const [planos, setPlanos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [planoAtualId, setPlanoAtualId] = useState<string | null>(null); // Estado para o plano do usuário
    const [modalVisible, setModalVisible] = useState(false);
    const [planoSelecionado, setPlanoSelecionado] = useState<{ id: string; nome: string } | null>(null);
    const user = auth.currentUser;

    useFocusEffect(
        useCallback(() => {
            if (user) {
                const userRef = ref(database, `users/${user.uid}`);
                onValue(userRef, (snapshot) => {
                    const userData = snapshot.val();
                    if (userData) {
                        setIsAdmin(userData.tipo === 'admin');
                        setPlanoAtualId(userData.planoId || null); // Pega o ID do plano assinado
                    }
                });
            }

            const planosRef = ref(database, 'planos');
            const unsubscribe = onValue(planosRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const listaFormatada = Object.keys(data).map(key => ({
                        id: key,
                        ...data[key]
                    }));
                    setPlanos(listaFormatada);
                } else {
                    setPlanos([]);
                }
                setLoading(false);
            });

            return () => unsubscribe();
        }, [user])
    );

    const handleAssinar = async (plano: any) => {
        if (!user) return;
        if (plano.id === planoAtualId) {
            Alert.alert("Aviso", "Você já possui este plano assinado.");
            return;
        }

        try {
            const userRef = ref(database, `users/${user.uid}`);
            await update(userRef, {
                planoId: plano.id,
                planoNome: plano.nome // Facilitar a exibição na DadosScreen
            });
            Alert.alert("Sucesso!", `Você agora assinou o plano ${plano.nome}.`);
        } catch (error) {
            Alert.alert("Erro", "Falha ao assinar plano.");
        }
    };

    const confirmarExclusao = (id: string, nome: string) => {
        setPlanoSelecionado({ id, nome });
        setModalVisible(true);
    };

    const executarExclusao = async () => {
        if (!planoSelecionado) return;
        try {
            const planoRef = ref(database, `planos/${planoSelecionado.id}`);
            await remove(planoRef);
            setModalVisible(false);
            setPlanoSelecionado(null);
        } catch (error: any) {
            console.log("ERRO AO EXCLUIR:", error.message);
            setModalVisible(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Modal
                transparent
                animationType="fade"
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <View style={styles.modalIconContainer}>
                            <Ionicons name="trash-outline" size={36} color="#FF6B6B" />
                        </View>
                        <Text style={styles.modalTitle}>Excluir Plano</Text>
                        <Text style={styles.modalMessage}>
                            Deseja remover o plano{' '}
                            <Text style={styles.modalNome}>"{planoSelecionado?.nome}"</Text>?
                            {'\n'}Esta ação não pode ser desfeita.
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                                <Text style={styles.btnCancelarText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.btnExcluir} onPress={executarExclusao}>
                                <Text style={styles.btnExcluirText}>Excluir</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <View style={styles.headerArea}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Nossos Planos</Text>
                        <Text style={styles.headerSubtitle}>Escolha a velocidade ideal.</Text>
                    </View>
                </View>
                {isAdmin && (
                    <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('CadastroPlanos')}>
                        <Ionicons name="add" size={28} color="#FFFFFF" />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {loading ? (
                    <ActivityIndicator size="large" color="#FF9500" style={{ marginTop: 50 }} />
                ) : planos.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="wifi-outline" size={60} color="#334155" />
                        <Text style={styles.emptyText}>Nenhum plano disponível</Text>
                    </View>
                ) : (
                    planos.map((plano) => (
                        <View key={plano.id} style={[styles.card, planoAtualId === plano.id && styles.activeCard]}>
                            {planoAtualId === plano.id && (
                                <View style={styles.activeBadge}>
                                    <Text style={styles.activeBadgeText}>PLANO ATUAL</Text>
                                </View>
                            )}

                            {isAdmin && (
                                <View style={styles.cardActions}>
                                    <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('EditarPlano', { plano })}>
                                        <Ionicons name="pencil-outline" size={22} color="#94A3B8" />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.actionBtn} onPress={() => confirmarExclusao(plano.id, plano.nome)}>
                                        <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
                                    </TouchableOpacity>
                                </View>
                            )}

                            <Text style={styles.planTitle}>{plano.nome}</Text>
                            <Text style={styles.price}>R$ {plano.preco}</Text>
                            <Text style={styles.featureText}>{plano.descricao}</Text>
                            <Text style={styles.validityText}>Fidelidade: {plano.validade} meses</Text>

                            <TouchableOpacity 
                                style={[styles.subscribeBtn, planoAtualId === plano.id && styles.disabledBtn]}
                                onPress={() => handleAssinar(plano)}
                            >
                                <Text style={styles.subscribeBtnText}>
                                    {planoAtualId === plano.id ? "Plano Ativo" : "Assinar Agora"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    headerArea: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 10 },
    backBtn: { marginRight: 15 },
    headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFFFFF' },
    headerSubtitle: { fontSize: 13, color: '#94A3B8' },
    addBtn: { backgroundColor: '#FF9500', width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 30 },
    modalBox: { backgroundColor: '#1E293B', borderRadius: 20, padding: 30, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
    modalIconContainer: { backgroundColor: 'rgba(255,107,107,0.1)', width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    modalMessage: { color: '#94A3B8', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 25 },
    modalNome: { color: '#FF9500', fontWeight: 'bold' },
    modalButtons: { flexDirection: 'row', gap: 12, width: '100%' },
    btnCancelar: { flex: 1, borderWidth: 1, borderColor: '#475569', borderRadius: 12, padding: 15, alignItems: 'center' },
    btnCancelarText: { color: '#FFF', fontWeight: 'bold' },
    btnExcluir: { flex: 1, backgroundColor: '#FF6B6B', borderRadius: 12, padding: 15, alignItems: 'center' },
    btnExcluirText: { color: '#FFF', fontWeight: 'bold' },
    scrollContent: { padding: 20 },
    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyText: { color: '#475569', fontSize: 18, fontWeight: 'bold', marginTop: 20 },
    card: { backgroundColor: '#1E293B', borderRadius: 20, padding: 25, marginBottom: 20, borderWidth: 1, borderColor: '#334155', position: 'relative' },
    activeCard: { borderColor: '#FF9500', borderWidth: 2 },
    activeBadge: { position: 'absolute', top: -10, alignSelf: 'center', backgroundColor: '#FF9500', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20 },
    activeBadgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
    planTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
    price: { color: '#FF9500', fontSize: 30, fontWeight: 'bold', marginVertical: 10 },
    featureText: { color: '#E2E8F0', fontSize: 14, marginBottom: 5 },
    validityText: { color: '#94A3B8', fontSize: 12, marginTop: 10, marginBottom: 15 },
    cardActions: { position: 'absolute', top: 15, right: 15, flexDirection: 'row', gap: 12 },
    actionBtn: { padding: 5 },
    subscribeBtn: { backgroundColor: '#FF9500', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    disabledBtn: { backgroundColor: '#334155' },
    subscribeBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }
});