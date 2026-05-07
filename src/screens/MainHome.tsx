import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { onValue, push, ref, serverTimestamp } from "firebase/database";
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { auth, database } from "../services/connectionFirebase";
import { checkConnectionLatency, measureDownloadSpeed } from "../utils/networkUtils";

const getStatusText = (ms: number | null) => {
    if (ms === null) return "Testando...";
    if (ms === -1) return "Offline";
    if (ms < 100) return "Excelente";
    if (ms < 300) return "Boa";
    return "Instável";
};



export default function Dashboard() {
    const [nomeUsuario, setNomeUsuario] = useState("");
    const [loading, setLoading] = useState(true);
    const [isTesting, setIsTesting] = useState(false);
    const [latency, setLatency] = useState<number | null>(null);
    const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null);
    const [historico, setHistorico] = useState<any[]>([]);
    const user = auth.currentUser;

    const [rocketAnim] = useState(new Animated.Value(0));

    // CARREGAR HISTÓRICO
    useEffect(() => {
        if (user) {
            const historicoRef = ref(database, `users/${user.uid}/historico_testes`);
            const unsubscribe = onValue(historicoRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const listaFormatada = Object.keys(data).map(key => ({
                        id: key,
                        ...data[key]
                    })).reverse().slice(0, 5);
                    setHistorico(listaFormatada);
                }
            });
            return () => unsubscribe();
        }
    }, [user]);

    // SALVAR NO BANCO
    const salvarNoHistorico = useCallback(async (speed: number, ping: number) => {
        if (!user) return;
        try {
            const historicoRef = ref(database, `users/${user.uid}/historico_testes`);
            await push(historicoRef, {
                download: speed,
                ping: ping,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            console.error("Erro ao salvar histórico:", error);
        }
    }, [user]);

    const iniciarAnimacaoFoguete = () => {
        rocketAnim.setValue(0);
        Animated.sequence([
            Animated.timing(rocketAnim, { toValue: 0.1, duration: 300, useNativeDriver: true, easing: Easing.linear }),
            Animated.timing(rocketAnim, { toValue: 1, duration: 1200, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
            Animated.delay(600),
            Animated.timing(rocketAnim, { toValue: 2, duration: 0, useNativeDriver: true }),
            Animated.spring(rocketAnim, { toValue: 0, friction: 8, tension: 15, useNativeDriver: true }),
        ]).start();
    };

    const realizarTestes = useCallback(async () => {
        if (isTesting) return;
        setIsTesting(true);
        setDownloadSpeed(null);
        setLatency(null);
        iniciarAnimacaoFoguete();

        await new Promise(resolve => setTimeout(resolve, 2500));
        const tempo = await checkConnectionLatency();
        const speed = await measureDownloadSpeed();

        setLatency(tempo);
        setDownloadSpeed(speed);

        if (speed > 0 && tempo !== -1) {
            await salvarNoHistorico(speed, tempo);
        }
        setIsTesting(false);
    }, [isTesting, salvarNoHistorico]);

    useEffect(() => {
        realizarTestes();
        const interval = setInterval(() => { realizarTestes(); }, 300000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (user) {
            const userRef = ref(database, `users/${user.uid}`);
            const unsubscribe = onValue(userRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const nomeCompleto = data.nome || data.name || "Usuário";
                    setNomeUsuario(nomeCompleto.split(' ')[0]);
                }
                setLoading(false);
            });
            return () => unsubscribe();
        }
    }, [user]);

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#FF9500" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.title}>JumpNet</Text>
                    <View style={styles.statusBadge}>
                        <View style={[styles.dot, { backgroundColor: isTesting ? '#FF9500' : '#22C55E' }]} />
                        <Text style={styles.statusText}>{isTesting ? 'TESTANDO...' : 'ONLINE'}</Text>
                    </View>
                </View>

                <View style={styles.content}>
                    <TouchableOpacity
                        style={[styles.shieldCircle, isTesting && styles.shieldCircleActive]}
                        onPress={realizarTestes}
                        disabled={isTesting}
                    >
                        <Animated.View style={{
                            transform: [
                                { translateY: rocketAnim.interpolate({ inputRange: [0, 0.1, 1, 2], outputRange: [0, 5, -600, 600] }) },
                                { translateX: rocketAnim.interpolate({ inputRange: [0, 0.1, 1, 2], outputRange: [0, 2, 500, -500] }) },
                                { scale: rocketAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 1.4, 0.8] }) }
                            ],
                            opacity: rocketAnim.interpolate({ inputRange: [0, 0.1, 0.8, 1, 1.2, 2], outputRange: [1, 1, 1, 0, 0, 1] })
                        }}>
                            <Ionicons name="rocket" size={80} color={isTesting ? "#94A3B8" : "#FF9500"} />
                        </Animated.View>
                        {isTesting && <ActivityIndicator size="large" color="#FF9500" style={styles.loader} />}
                    </TouchableOpacity>

                    <Text style={styles.welcomeText}>Bem-vindo, {nomeUsuario}</Text>
                    <Text style={styles.infoText}>
                        {isTesting ? "Os motores estão ligados..." : "Toque no foguete para testar"}
                    </Text>
                </View>

                <View style={styles.infoGrid}>
                    <View style={styles.infoBox}>
                        <MaterialCommunityIcons name="speedometer" size={24} color="#FF9500" />
                        <Text style={styles.infoBoxLabel}>Download</Text>
                        <Text style={styles.infoBoxValue}>
                            {downloadSpeed !== null ? `${downloadSpeed} Mbps` : "..."}
                        </Text>
                    </View>

                    <View style={styles.infoBox}>
                        <MaterialCommunityIcons
                            name={latency !== null && latency < 200 ? "wifi-check" : "alert-circle"}
                            size={24}
                            color={latency !== null && latency < 200 ? "#22C55E" : "#FF9500"}
                        />
                        <Text style={styles.infoBoxLabel}>Latência</Text>
                        <Text style={[styles.infoBoxValue, { fontSize: 16, color: latency !== null && latency < 200 ? "#22C55E" : "#FF9500" }]}>
                            {getStatusText(latency)}
                        </Text>
                        <Text style={{ color: '#94A3B8', fontSize: 12, fontWeight: 'bold' }}>
                            {latency !== null && latency !== -1 ? `${latency} ms` : "--"}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.refreshButton} onPress={realizarTestes} disabled={isTesting}>
                    <Ionicons name="refresh" size={20} color="#FFF" />
                    <Text style={styles.refreshButtonText}>Atualizar Conexão</Text>
                </TouchableOpacity>

                {/* HISTÓRICO DENTRO DO SCROLLVIEW */}
                <View style={styles.historySection}>
                    <Text style={styles.historyTitle}>Últimos Testes</Text>
                    {historico.length === 0 ? (
                        <Text style={styles.emptyHistory}>Nenhum teste registrado ainda.</Text>
                    ) : (
                        historico.map((item) => (
                            <View key={item.id} style={styles.historyItem}>
                                <View style={styles.historyLeft}>
                                    <Ionicons name="time-outline" size={16} color="#94A3B8" />
                                    <Text style={styles.historyDate}>
                                        {item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                    </Text>
                                </View>
                                <View style={styles.historyRight}>
                                    <Text style={styles.historyValue}>{item.download} Mbps</Text>
                                    <Text style={styles.historyPing}>{item.ping} ms</Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                <Text style={styles.footerText}>PingoNet Monitor v1.2</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A', paddingHorizontal: 25 },
    header: { marginTop: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 50 },
    title: { fontSize: 26, fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 1 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#334155' },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    statusText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
    content: { alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
    shieldCircle: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FF9500', marginBottom: 30, elevation: 10 },
    shieldCircleActive: { borderColor: '#94A3B8' },
    loader: { position: 'absolute' },
    welcomeText: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
    infoText: { fontSize: 14, color: '#94A3B8', textAlign: 'center' },
    infoGrid: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 20 },
    infoBox: { backgroundColor: '#1E293B', width: '48%', padding: 20, borderRadius: 15, borderWidth: 1, borderColor: '#334155', alignItems: 'center', minHeight: 140 },
    infoBoxLabel: { color: '#94A3B8', fontSize: 11, marginTop: 5, textTransform: 'uppercase', letterSpacing: 1 },
    infoBoxValue: { color: '#FFF', fontSize: 24, fontWeight: '900', marginTop: 5, textAlign: 'center' },
    refreshButton: { backgroundColor: '#FF9500', flexDirection: 'row', padding: 18, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    refreshButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
    footerText: { color: '#475569', textAlign: 'center', marginTop: 10, marginBottom: 20, fontSize: 12 },
    
    // ESTILOS DO HISTÓRICO
    historySection: { marginTop: 10, marginBottom: 20 },
    historyTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    historyItem: {
        backgroundColor: '#1E293B',
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#FF9500'
    },
    historyLeft: { flexDirection: 'row', alignItems: 'center' },
    historyDate: { color: '#94A3B8', marginLeft: 8, fontSize: 14 },
    historyRight: { alignItems: 'flex-end' },
    historyValue: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
    historyPing: { color: '#22C55E', fontSize: 12 },
    emptyHistory: { color: '#475569', textAlign: 'center', fontStyle: 'italic' }
});