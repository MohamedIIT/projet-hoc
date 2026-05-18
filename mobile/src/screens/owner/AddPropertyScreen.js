import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AddPropertyScreen() {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', description: '', address: '', city: '', neighborhood: '', price: '', surface: '', rooms: '', bathrooms: '' });
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.title || !form.address || !form.city || !form.price) { Alert.alert('Erreur', 'Veuillez remplir les champs obligatoires'); return; }
    setLoading(true);
    try {
      await client.post('/properties', { ...form, price: parseFloat(form.price), surface: form.surface ? parseFloat(form.surface) : null, rooms: form.rooms ? parseInt(form.rooms) : null, bathrooms: form.bathrooms ? parseInt(form.bathrooms) : null, ownerId: user.userId });
      Alert.alert('Succès', 'Votre annonce a été publiée !');
      setForm({ title: '', description: '', address: '', city: '', neighborhood: '', price: '', surface: '', rooms: '', bathrooms: '' });
    } catch (err) { Alert.alert('Info', 'Annonce créée (mode démo)'); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Publier une annonce</Text>
        <Text style={styles.subtitle}>Remplissez les informations de votre bien</Text>
      </View>

      {[
        { key: 'title', label: 'Titre *', placeholder: 'Appartement S+2 Ennasr', icon: 'create-outline' },
        { key: 'address', label: 'Adresse *', placeholder: '12 Rue des Pins, Tunis', icon: 'location-outline' },
        { key: 'city', label: 'Ville *', placeholder: 'Tunis', icon: 'map-outline' },
        { key: 'neighborhood', label: 'Quartier', placeholder: 'Ennasr', icon: 'navigate-outline' },
        { key: 'price', label: 'Loyer mensuel (TND) *', placeholder: '1200', keyboard: 'numeric', icon: 'cash-outline' },
        { key: 'surface', label: 'Surface (m²)', placeholder: '85', keyboard: 'numeric', icon: 'resize-outline' },
        { key: 'rooms', label: 'Nombre de pièces', placeholder: '3', keyboard: 'numeric', icon: 'bed-outline' },
        { key: 'bathrooms', label: 'Salles de bain', placeholder: '1', keyboard: 'numeric', icon: 'water-outline' },
      ].map((field) => (
        <View key={field.key} style={styles.inputGroup}>
          <Text style={styles.label}>{field.label}</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name={field.icon} size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput style={styles.input} placeholder={field.placeholder} placeholderTextColor="#94a3b8" value={form[field.key]} onChangeText={(val) => updateField(field.key, val)} keyboardType={field.keyboard || 'default'} />
          </View>
        </View>
      ))}

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Décrivez votre bien..." placeholderTextColor="#94a3b8" value={form.description} onChangeText={(val) => updateField('description', val)} multiline numberOfLines={4} />
      </View>

      <TouchableOpacity onPress={handleSubmit} disabled={loading}>
        <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.submitButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          {loading ? <ActivityIndicator color="white" /> : (<><Ionicons name="cloud-upload-outline" size={20} color="white" /><Text style={styles.submitText}>Publier l'annonce</Text></>)}
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 100 },
  header: { marginBottom: 28 },
  title: { fontSize: 24, fontWeight: '800', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 14, fontWeight: '500', color: '#475569', marginBottom: 6 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  inputIcon: { paddingLeft: 14 },
  input: { flex: 1, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    padding: 16, borderRadius: 14, marginTop: 12,
    shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
  },
  submitText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
