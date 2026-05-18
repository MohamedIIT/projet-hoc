import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function ChatBubble({ message }) {
  const { text, isBot } = message;

  if (isBot) {
    return (
      <View style={styles.botRow}>
        <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.botAvatar}>
          <Ionicons name="sparkles" size={12} color="white" />
        </LinearGradient>
        <View style={styles.botBubble}>
          <Text style={styles.botText}>{text}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.userRow}>
      <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.userBubble} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <Text style={styles.userText}>{text}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  botRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 14, gap: 8, maxWidth: '85%' },
  botAvatar: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  botBubble: {
    backgroundColor: '#ffffff', borderRadius: 16, borderBottomLeftRadius: 4, padding: 14,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4,
  },
  botText: { color: '#1e293b', fontSize: 14, lineHeight: 21 },
  userRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 14 },
  userBubble: { borderRadius: 16, borderBottomRightRadius: 4, padding: 14, maxWidth: '80%' },
  userText: { color: 'white', fontSize: 14, lineHeight: 21 },
});
