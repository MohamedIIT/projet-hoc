import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ChatBubble from '../components/ChatBubble';
import client from '../api/client';

const WELCOME = "Bonjour ! 👋 Je suis l'assistant Smart-Location Tunisie. Comment puis-je vous aider ?\n\nVous pouvez me demander :\n• Les biens disponibles dans votre ville\n• Les prix du marché en TND (Dinar Tunisien)\n• Les démarches de location en Tunisie\n• De l'aide pour publier un bien";

export default function ChatbotScreen() {
  const [messages, setMessages] = useState([
    { id: '0', text: WELCOME, isBot: true },
  ]);
  const [history, setHistory] = useState([]); // [{role, content}] for the API
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now().toString(), text, isBot: false };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    scrollToBottom();

    // Keep last 12 exchanges (24 messages) in history
    const newHistory = [...history, { role: 'user', content: text }];
    const trimmedHistory = newHistory.length > 24 ? newHistory.slice(-24) : newHistory;

    try {
      const res = await client.post('/chatbot/ask', {
        message: text,
        history: trimmedHistory,
      });
      const botText = res.data.response || "Je n'ai pas pu traiter votre demande.";
      const botMsg = { id: (Date.now() + 1).toString(), text: botText, isBot: true };
      setMessages((prev) => [...prev, botMsg]);
      setHistory([...trimmedHistory, { role: 'assistant', content: botText }]);
      scrollToBottom();
    } catch {
      const errMsg = { id: (Date.now() + 1).toString(), text: "Je suis désolé, je rencontre un problème technique. Veuillez réessayer.", isBot: true };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearConversation = () => {
    setMessages([{ id: '0', text: WELCOME, isBot: true }]);
    setHistory([]);
  };

  const renderItem = useCallback(({ item }) => <ChatBubble message={item} />, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.botAvatar}>
          <Ionicons name="sparkles" size={20} color="white" />
        </LinearGradient>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Assistant IA</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: loading ? '#f59e0b' : '#22c55e' }]} />
            <Text style={[styles.headerSubtitle, loading && { color: '#f59e0b' }]}>
              {loading ? "En train d'écrire..." : 'En ligne'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={clearConversation} style={styles.clearBtn}>
          <Ionicons name="refresh-outline" size={20} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToBottom}
      />

      {/* Typing indicator */}
      {loading && (
        <View style={styles.typingContainer}>
          <View style={styles.typingBubble}>
            <ActivityIndicator size="small" color="#4F46E5" />
            <Text style={styles.typingText}>L'assistant réfléchit...</Text>
          </View>
        </View>
      )}

      {/* Quick suggestion chips */}
      {messages.length === 1 && (
        <View style={styles.suggestions}>
          {['Biens disponibles', 'Prix du marché', 'Comment réserver ?'].map((s) => (
            <TouchableOpacity key={s} style={styles.chip} onPress={() => { setInput(s); }}>
              <Text style={styles.chipText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Posez votre question..."
          placeholderTextColor="#94a3b8"
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
          onSubmitEditing={sendMessage}
          blurOnSubmit={false}
        />
        <TouchableOpacity onPress={sendMessage} disabled={loading || !input.trim()}>
          <LinearGradient
            colors={input.trim() && !loading ? ['#4F46E5', '#7C3AED'] : ['#e2e8f0', '#e2e8f0']}
            style={styles.sendButton}
          >
            <Ionicons name="send" size={18} color={input.trim() && !loading ? 'white' : '#94a3b8'} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#e2e8f0', backgroundColor: '#ffffff',
  },
  botAvatar: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  headerSubtitle: { fontSize: 12, color: '#22c55e' },
  clearBtn: { padding: 6 },
  messagesList: { paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 8 },
  typingContainer: { paddingHorizontal: 16, paddingBottom: 4 },
  typingBubble: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 12, padding: 10,
    alignSelf: 'flex-start', shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 4, elevation: 2,
  },
  typingText: { fontSize: 13, color: '#64748b' },
  suggestions: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: 16, paddingBottom: 8,
  },
  chip: {
    backgroundColor: '#EEF2FF', borderRadius: 20, borderWidth: 1,
    borderColor: '#c7d2fe', paddingHorizontal: 14, paddingVertical: 7,
  },
  chipText: { fontSize: 13, color: '#4F46E5', fontWeight: '600' },
  inputContainer: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 36,
    borderTopWidth: 1, borderTopColor: '#e2e8f0', backgroundColor: '#ffffff',
  },
  input: {
    flex: 1, backgroundColor: '#f1f5f9', borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 15,
    color: '#1e293b', maxHeight: 100, borderWidth: 1, borderColor: '#e2e8f0',
  },
  sendButton: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
});
