import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ref, update } from "firebase/database";
import React, { useState } from 'react';
import {
    SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { database } from "../services/connectionFirebase";

export default function EditarPlanoScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { plano } = route.params;

    const [nome, setNome] = useState(String(plano.nome || ""));
    const [preco, setPreco] = useState(String(plano.preco || ""));
    const [descricao, setDescricao] = useState(String(plano.descricao || ""));
    const [validade, setValidade] = useState(String(plano.validade || ""));
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState('');

    async function salvarEdicao() {
        if (!nome || !preco || !descricao || !validade) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        const precoNumerico = parseFloat(preco.replace(',', '.'));
        const validadeNumerica = parseInt(validade);

        if (isNaN(precoNumerico)) {
            setErro("Preço inválido. Use o formato 99.90");
            return;
        }

        if (isNaN(validadeNumerica)) {
            setErro("Validade inválida. Digite apenas números.");
            return;
        }

        if (salvando) return;
        setSalvando(true);
        setErro("");

        try {
            const planoRef = ref(database, `planos/${plano.id}`);
            await update(planoRef, {
                nome,
                preco: precoNumerico,
                descricao,
                validade: validadeNumerica,
            });
            navigation.goBack();
        } catch (error) {
            console.error(error);
            setErro("Falha ao atualizar. Tente novamente.");
            setSalvando(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Editar Plano</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.label}>NOME DO PLANO *</Text>
                <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Ex: Fibra 500 Mega" placeholderTextColor="#94A3B8" />

                <Text style={styles.label}>PREÇO (R$) *</Text>
                <TextInput style={styles.input} value={preco} onChangeText={setPreco} keyboardType="numeric" placeholder="Ex: 99.90" placeholderTextColor="#94A3B8" />

                <Text style={styles.label}>DESCRIÇÃO *</Text>
                <TextInput style={[styles.input, { height: 80 }]} value={descricao} onChangeText={setDescricao} multiline placeholder="Detalhes do plano" placeholderTextColor="#94A3B8" />

                <Text style={styles.label}>VALIDADE (MESES) *</Text>
                <TextInput style={styles.input} value={validade} onChangeText={setValidade} keyboardType="numeric" placeholder="Ex: 12" placeholderTextColor="#94A3B8" />

                {erro ? <Text style={styles.erroText}>{erro}</Text> : null}

                <TouchableOpacity
                    style={[styles.button, salvando && styles.buttonDisabled]}
                    onPress={salvarEdicao}
                    disabled={salvando}
                >
                    <Text style={styles.buttonText}>
                        {salvando ? "SALVANDO..." : "SALVAR ALTERAÇÕES"}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 40 },
    title: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
    content: { padding: 25 },
    label: { color: '#FF9500', fontSize: 12, fontWeight: 'bold', marginBottom: 8, marginLeft: 5 },
    input: { backgroundColor: '#1E293B', color: '#FFF', borderRadius: 12, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
    erroText: { color: '#FF4444', textAlign: 'center', marginBottom: 15, fontWeight: 'bold' },
    button: { backgroundColor: '#FF9500', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
});