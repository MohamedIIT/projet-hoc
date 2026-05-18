import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function OwnerDashboardScreen() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchMyProperties(); }, []);

  const fetchMyProperties = async () => {
    try {
      const response = await client.get(`/properties/owner/${user.userId}`);
      setProperties(response.data);
    } catch (err) {
      setProperties([
        { id: 1, title: 'Appartement S+2 Ennasr', city: 'Tunis', price: 1200, rooms: 3, status: 'LIBRE', viewCount: 128 },
        { id: 2, title: 'Studio Meublé Centre', city: 'Sfax', price: 650, rooms: 1, status: 'LOUE', viewCount: 64 },
      ]);
    } finally { setLoading(false); }
  };

  const totalViews = properties.reduce((sum, p) => sum + (p.viewCount || 0), 0);
  const libre = properties.filter(p => p.status === 'LIBRE').length;
  const loue = properties.filter(p => p.status === 'LOUE').length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Biens</Text>
        <Text style={styles.subtitle}>Gérez vos annonces</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderLeftColor: '#4F46E5' }]}>
          <Text style={styles.statValue}>{properties.length}</Text>
          <Text style={styles.statLabel}>Annonces</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#22c55e' }]}>
          <Text style={styles.statValue}>{libre}</Text>
          <Text style={styles.statLabel}>Libres</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#7C3AED' }]}>
          <Text style={styles.statValue}>{loue}</Text>
          <Text style={styles.statLabel}>Loués</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#f59e0b' }]}>
          <Text style={styles.statValue}>{totalViews}</Text>
          <Text style={styles.statLabel}>Vues</Text>
        </View>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.propertyCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <View style={[styles.statusBadge, item.status === 'LIBRE' ? styles.badgeLibre : styles.badgeLoue]}>
                <Text style={[styles.badgeText, item.status === 'LIBRE' ? { color: '#16a34a' } : { color: '#4F46E5' }]}>{item.status === 'LIBRE' ? 'Libre' : 'Loué'}</Text>
              </View>
            </View>
            <View style={styles.cardInfo}>
              <View style={styles.infoItem}>
                <Ionicons name="location-outline" size={14} color="#94a3b8" />
                <Text style={styles.infoText}>{item.city}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="cash-outline" size={14} color="#4F46E5" />
                <Text style={styles.priceText}>{item.price?.toLocaleString()} TND</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="eye-outline" size={14} color="#94a3b8" />
                <Text style={styles.infoText}>{item.viewCount || 0} vues</Text>
              </View>
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<View style={styles.emptyState}><Ionicons name="business-outline" size={48} color="#94a3b8" /><Text style={styles.emptyText}>Aucune annonce publiée</Text></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9', paddingTop: 60 },
  header: { paddingHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 20 },
  statCard: {
    flex: 1, backgroundColor: '#ffffff', borderRadius: 12, padding: 14,
    borderLeftWidth: 3, borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
  statLabel: { fontSize: 11, color: '#64748b', marginTop: 2 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  propertyCard: {
    backgroundColor: '#ffffff', borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeLibre: { backgroundColor: 'rgba(34,197,94,0.1)' },
  badgeLoue: { backgroundColor: 'rgba(79,70,229,0.1)' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  cardInfo: { flexDirection: 'row', gap: 16 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { fontSize: 13, color: '#64748b' },
  priceText: { fontSize: 13, color: '#4F46E5', fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#64748b', fontSize: 16, marginTop: 12 },
});
