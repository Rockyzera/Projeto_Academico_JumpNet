import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from "firebase/database";
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity
} from 'react-native';
import { auth, database } from '../services/connectionFirebase';

export default function RegisterUser() {
  const navigation = useNavigation();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [cellphone, setCellphone] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [mensagem, setMensagem] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const formatCellphone = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{0,2})(\d{0,5})(\d{0,4})$/);
    if (!match) return cleaned;
    if (!match[2]) return match[1];
    return `(${match[1]}) ${match[2]}${match[3] ? "-" + match[3] : ""}`;
  };

  const validateEmail = (email: string) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };

  const handleRegister = async () => {
    setMensagem("");
    
    // Validações básicas
    if (!name.trim() || !email.trim() || !password.trim()) {
      setMensagem("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    if (!validateEmail(email)) {
      setMensagem("Por favor, insira um e-mail válido.");
      return;
    }
    if (cellphone.length < 14) {
      setMensagem("Insira um telefone válido com DDD.");
      return;
    }
    if (password.length < 6) {
      setMensagem("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    setLoading(true);

    try {
      // 1. Criar usuário no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user) {
        // 2. Salvar dados complementares no Realtime Database
        // Adicionamos 'tipo' e 'plano_ativo' para o sistema de permissões
        await set(ref(database, `users/${user.uid}`), {
          uid: user.uid,
          name: name,
          cellphone: cellphone,
          email: email,
          tipo: "cliente",       // Padrão: Todo novo registro é cliente
          plano_ativo: "Nenhum", // Inicializa sem plano assinado
          createdAt: new Date().toISOString(),
        });
      }

      setMensagem("Conta criada com sucesso!");
      
      // Limpar campos
      setName(""); 
      setEmail(""); 
      setCellphone(""); 
      setPassword("");

      // Navegar para Home após um curto delay para o usuário ler a mensagem
      setTimeout(() => {
        navigation.navigate('HomeScreen' as never);
      }, 1500);

    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setMensagem("Este e-mail já está em uso.");
      } else {
        setMensagem("Erro ao criar conta. Tente novamente.");
        console.error("Erro no Registro:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={28} color="#FF9500" />
      </TouchableOpacity>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Junte-se à JumpNet hoje mesmo.</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Nome Completo"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor="#94A3B8"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Telefone (00) 00000-0000"
          placeholderTextColor="#94A3B8"
          keyboardType="phone-pad"
          maxLength={15}
          value={cellphone}
          onChangeText={(text) => setCellphone(formatCellphone(text))}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha (mín. 6 caracteres)"
          placeholderTextColor="#94A3B8"
          secureTextEntry 
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity 
          style={[styles.button, loading && { opacity: 0.7 }]} 
          onPress={handleRegister}
          activeOpacity={0.8}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>CADASTRAR</Text>
          )}
        </TouchableOpacity>

        {mensagem !== "" && (
          <Text style={styles.messageText}>{mensagem}</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1E293B',
    color: '#FFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#334155',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#FF9500',
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
    alignItems: 'center',
    minHeight: 60,
    justifyContent: 'center'
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
  messageText: {
    color: '#FF9500',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    fontWeight: 'bold',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 10,
  },
});