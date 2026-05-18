import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function PropertyDetailScreen({ route, navigation }) {
  const { property } = route.params;
  const { user } = useAuth();

  const handleReserve = () => {
    navigation.navigate('Reservation', { property });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.photoContainer}>
          <LinearGradient colors={['#e0e7ff', '#eef2ff']} style={styles.photoPlaceholder}>
            <Ionicons name="image-outline" size={48} color="#94a3b8" />
            <Text style={styles.photoText}>Photos du bien</Text>
          </LinearGradient>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{property.title}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={16} color="#4F46E5" />
                <Text style={styles.locationText}>{property.city}</Text>
              </View>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>{property.price?.toLocaleString()} TND</Text>
              <Text style={styles.priceUnit}>/mois</Text>
            </View>
          </View>

          <View style={styles.featuresRow}>
            <View style={styles.featureItem}>
              <Ionicons name="bed-outline" size={20} color="#7C3AED" />
              <Text style={styles.featureValue}>{property.rooms || '–'}</Text>
              <Text style={styles.featureLabel}>Pièces</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="resize-outline" size={20} color="#7C3AED" />
              <Text style={styles.featureValue}>{property.surface || '–'}</Text>
              <Text style={styles.featureLabel}>m²</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="water-outline" size={20} color="#7C3AED" />
              <Text style={styles.featureValue}>{property.bathrooms || '–'}</Text>
              <Text style={styles.featureLabel}>SdB</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="eye-outline" size={20} color="#7C3AED" />
              <Text style={styles.featureValue}>{property.viewCount || 0}</Text>
              <Text style={styles.featureLabel}>Vues</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {property.description || "Magnifique bien immobilier situé dans un quartier calme et résidentiel. Proche de toutes commodités : transports, commerces, écoles. Idéal pour une famille ou un professionnel."}
            </Text>
          </View>

          <View style={[styles.badge, property.status === 'LIBRE' ? styles.badgeSuccess : styles.badgePrimary]}>
            <Text style={[styles.badgeText, property.status === 'LIBRE' ? { color: '#16a34a' } : { color: '#4F46E5' }]}>
              {property.status === 'LIBRE' ? '🟢 Disponible' : '🔵 Loué'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {property.status === 'LIBRE' && user?.role !== 'PROPRIETAIRE' && (
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleReserve}>
            <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.reserveButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="calendar-outline" size={20} color="white" />
              <Text style={styles.reserveText}>Demander une location</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  photoContainer: { width, height: 260 },
  photoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  photoText: { color: '#94a3b8', marginTop: 8, fontSize: 14 },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { color: '#475569', fontSize: 14 },
  priceContainer: { alignItems: 'flex-end' },
  price: { fontSize: 22, fontWeight: '800', color: '#4F46E5' },
  priceUnit: { fontSize: 12, color: '#64748b' },
  featuresRow: {
    flexDirection: 'row', backgroundColor: '#ffffff', borderRadius: 16,
    padding: 16, marginBottom: 24, justifyContent: 'space-around',
    borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8,
  },
  featureItem: { alignItems: 'center', gap: 4 },
  featureValue: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  featureLabel: { fontSize: 11, color: '#64748b' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
  description: { fontSize: 14, color: '#475569', lineHeight: 22 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  badgeSuccess: { backgroundColor: 'rgba(34,197,94,0.1)' },
  badgePrimary: { backgroundColor: 'rgba(79,70,229,0.1)' },
  badgeText: { fontSize: 14, fontWeight: '600' },
  footer: { padding: 20, paddingBottom: 36, borderTopWidth: 1, borderTopColor: '#e2e8f0', backgroundColor: '#ffffff' },
  reserveButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    padding: 16, borderRadius: 14, shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
  },
  reserveText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
