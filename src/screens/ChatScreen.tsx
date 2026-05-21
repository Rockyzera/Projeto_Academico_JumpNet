import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native'; // Importação necessária
import React, { useRef, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

export default function ChatScreen() {
    const navigation = useNavigation(); // Hook de navegação
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', text: 'Olá! Sou o assistente virtual do JumpNet. Selecione uma dúvida abaixo ou digite sua pergunta.', sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const faqOptions = [
        "Como o teste funciona?",
        "O que é Latência?",
        "Dicas para melhorar o Wi-Fi",
        "Sobre o JumpNet"
    ];

    const generateBotResponse = (userMessage: string) => {
        const text = userMessage.toLowerCase();
        
        if (text.includes('como o teste funciona') || text.includes('velocidade') || text.includes('download')) {
            return "Nossos testes são realizados conectando-se aos servidores de alta performance da Cloudflare. Simulamos a transferência de pacotes de dados para calcular sua velocidade de download e o tempo de resposta com precisão.";
        } else if (text.includes('latência') || text.includes('ping') || text.includes('ms')) {
            return "A latência (ou ping) é o tempo que um pacote de dados leva para ir do seu dispositivo até o servidor e voltar. Valores abaixo de 100ms são considerados excelentes para navegação fluida e jogos online.";
        } else if (text.includes('melhorar') || text.includes('dicas') || text.includes('wi-fi')) {
            return "Para otimizar sua conexão:\n1. Fique mais próximo do roteador.\n2. Evite obstáculos físicos (paredes grossas).\n3. Para máxima estabilidade, utilize uma conexão cabeada (Ethernet).";
        } else if (text.includes('sobre') || text.includes('jumpnet') || text.includes('projeto')) {
            return "O JumpNet é uma plataforma de diagnóstico e monitoramento de redes projetada para oferecer análises rápidas, garantindo que você extraia o máximo da sua infraestrutura de internet.";
        } else {
            const genericResponses = [
                "Compreendo. O JumpNet monitora constantemente a estabilidade da sua rede para garantir o melhor desempenho.",
                "Posso ajudar com diagnósticos de rede. Tente me perguntar sobre 'Latência' ou 'Como o teste funciona'.",
                "Nossa arquitetura foi desenhada para trazer diagnósticos precisos. Como posso ajudar com sua conexão hoje?"
            ];
            return genericResponses[Math.floor(Math.random() * genericResponses.length)];
        }
    };

    const processUserMessage = (textToSend: string) => {
        if (textToSend.trim() === '') return;

        const newUserMsg: Message = { id: Date.now().toString(), text: textToSend, sender: 'user' };
        setMessages(prev => [...prev, newUserMsg]);
        setInputText('');
        setIsTyping(true);

        setTimeout(() => {
            const botResponseText = generateBotResponse(newUserMsg.text);
            const newBotMsg: Message = { id: (Date.now() + 1).toString(), text: botResponseText, sender: 'bot' };
            setMessages(prev => [...prev, newBotMsg]);
            setIsTyping(false);
        }, 1000);
    };

    const handleSend = () => {
        processUserMessage(inputText);
    };

    const handleQuickReply = (optionText: string) => {
        processUserMessage(optionText);
    };

    const renderItem = ({ item }: { item: Message }) => {
        const isUser = item.sender === 'user';
        return (
            <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.botBubble]}>
                <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
                    {item.text}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* HEADER COM BOTÃO DE VOLTAR */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={styles.backButton}
                >
                    <Ionicons name="arrow-back" size={26} color="#FF9500" />
                </TouchableOpacity>
                
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>JumpNet Assistant</Text>
                    <View style={styles.onlineIndicator}>
                        <View style={styles.dot} />
                        <Text style={styles.onlineText}>Online</Text>
                    </View>
                </View>
                
                {/* Espaçador invisível para manter o título centralizado */}
                <View style={{ width: 26 }} /> 
            </View>

            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.chatContainer}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />

                {isTyping && (
                    <Text style={styles.typingIndicator}>Assistente está digitando...</Text>
                )}

                <View style={styles.quickRepliesContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {faqOptions.map((option, index) => (
                            <TouchableOpacity 
                                key={index} 
                                style={styles.quickReplyButton}
                                onPress={() => handleQuickReply(option)}
                            >
                                <Text style={styles.quickReplyText}>{option}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Escreva sua mensagem..."
                        placeholderTextColor="#94A3B8"
                        value={inputText}
                        onChangeText={setInputText}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                        <Ionicons name="send" size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 15, 
        paddingBottom: 15, 
        paddingTop: Platform.OS === 'android' ? 40 : 10,
        borderBottomWidth: 1, 
        borderBottomColor: '#1E293B' 
    },
    backButton: {
        padding: 5,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
    onlineIndicator: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 5 },
    onlineText: { color: '#94A3B8', fontSize: 11 },
    chatContainer: { padding: 15, paddingBottom: 20 },
    messageBubble: { maxWidth: '85%', padding: 15, borderRadius: 20, marginBottom: 12 },
    userBubble: { backgroundColor: '#FF9500', alignSelf: 'flex-end', borderBottomRightRadius: 5 },
    botBubble: { backgroundColor: '#1E293B', alignSelf: 'flex-start', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#334155' },
    messageText: { fontSize: 15, lineHeight: 22 },
    userText: { color: '#FFFFFF' },
    botText: { color: '#E2E8F0' },
    typingIndicator: { color: '#94A3B8', fontSize: 12, fontStyle: 'italic', marginLeft: 20, marginBottom: 10 },
    quickRepliesContainer: { paddingHorizontal: 15, paddingBottom: 10, borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 10 },
    quickReplyButton: { backgroundColor: '#334155', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#475569' },
    quickReplyText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
    inputContainer: { flexDirection: 'row', padding: 15, paddingBottom: Platform.OS === 'ios' ? 30 : 15, backgroundColor: '#1E293B', alignItems: 'center' },
    input: { flex: 1, backgroundColor: '#0F172A', color: '#FFFFFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, borderWidth: 1, borderColor: '#334155', marginRight: 10 },
    sendButton: { backgroundColor: '#FF9500', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }
});