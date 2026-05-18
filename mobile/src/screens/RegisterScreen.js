import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('LOCATAIRE');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      await register(fullName, email, password, phone, role);
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Rejoignez Smart-Location</Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nom complet *</Text>
            <TextInput style={styles.input} placeholder="Ahmed Benali" placeholderTextColor="#94a3b8" value={fullName} onChangeText={setFullName} />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email *</Text>
            <TextInput style={styles.input} placeholder="votre@email.com" placeholderTextColor="#94a3b8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe *</Text>
            <TextInput style={styles.input} placeholder="Min. 6 caractères" placeholderTextColor="#94a3b8" value={password} onChangeText={setPassword} secureTextEntry />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Téléphone</Text>
            <TextInput style={styles.input} placeholder="0555 XX XX XX" placeholderTextColor="#94a3b8" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Je suis *</Text>
            <View style={styles.roleSelector}>
              <TouchableOpacity style={[styles.roleButton, role === 'LOCATAIRE' && styles.roleButtonActive]} onPress={() => setRole('LOCATAIRE')}>
                <Text style={[styles.roleButtonText, role === 'LOCATAIRE' && styles.roleButtonTextActive]}>🏠 Locataire</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.roleButton, role === 'PROPRIETAIRE' && styles.roleButtonActive]} onPress={() => setRole('PROPRIETAIRE')}>
                <Text style={[styles.roleButtonText, role === 'PROPRIETAIRE' && styles.roleButtonTextActive]}>🔑 Propriétaire</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity onPress={handleRegister} disabled={loading}>
            <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.registerButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              {loading ? <ActivityIndicator color="white" /> : <Text style={styles.registerButtonText}>S'inscrire</Text>}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>Déjà un compte ? <Text style={styles.loginLinkText}>Se connecter</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 60 },
  title: { fontSize: 28, fontWeight: '800', color: '#1e293b', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 32 },
  form: { width: '100%' },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 14, fontWeight: '500', color: '#475569', marginBottom: 6 },
  input: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 14, fontSize: 16, color: '#1e293b' },
  roleSelector: { flexDirection: 'row', gap: 10 },
  roleButton: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  roleButtonActive: { borderColor: '#4F46E5', backgroundColor: '#eef2ff' },
  roleButtonText: { color: '#64748b', fontWeight: '600', fontSize: 14 },
  roleButtonTextActive: { color: '#4F46E5' },
  registerButton: { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12 },
  registerButtonText: { color: 'white', fontSize: 16, fontWeight: '700' },
  loginLink: { marginTop: 24, alignItems: 'center' },
  loginText: { color: '#64748b', fontSize: 14 },
  loginLinkText: { color: '#4F46E5', fontWeight: '600' },
});
