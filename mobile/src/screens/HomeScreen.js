import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, StatusBar, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropertyCard from '../components/PropertyCard';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const [properties, setProperties] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => { fetchProperties(); }, []);

  const fetchProperties = async () => {
    try {
      const response = await client.get('/properties/available');
      setProperties(response.data);
    } catch (err) {
      setProperties([
        { id: 1, title: 'Appartement S+2 Ennasr', city: 'Tunis', price: 1200, rooms: 3, surface: 85, photos: '[]', status: 'LIBRE' },
        { id: 2, title: 'Villa Bord de Mer', city: 'Sousse', price: 3500, rooms: 5, surface: 250, photos: '[]', status: 'LIBRE' },
        { id: 3, title: 'Studio Meublé Centre', city: 'Sfax', price: 650, rooms: 1, surface: 35, photos: '[]', status: 'LIBRE' },
        { id: 4, title: 'Duplex avec Jardin', city: 'La Marsa', price: 2800, rooms: 4, surface: 160, photos: '[]', status: 'LIBRE' },
        { id: 5, title: 'S+1 Résidence Sécurisée', city: 'Lac 2', price: 900, rooms: 2, surface: 55, photos: '[]', status: 'LIBRE' },
      ]);
    }
  };

  const onRefresh = async () => { setRefreshing(true); await fetchProperties(); setRefreshing(false); };

  const filteredProperties = properties.filter(p =>
    p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour, {user?.fullName?.split(' ')[0] || 'Guest'} 👋</Text>
          <Text style={styles.headerSubtitle}>Trouvez votre prochaine location</Text>
        </View>
        <TouchableOpacity style={styles.notifButton}>
          <Ionicons name="notifications-outline" size={22} color="#1e293b" />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
        <TextInput style={styles.searchInput} placeholder="Rechercher par ville, type..." placeholderTextColor="#94a3b8" value={searchQuery} onChangeText={setSearchQuery} />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredProperties}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetail', { property: item })} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4F46E5" />}
        ListHeaderComponent={<Text style={styles.sectionTitle}>{filteredProperties.length} biens disponibles</Text>}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="home-outline" size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>Aucun bien trouvé</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#1e293b' },
  headerSubtitle: { fontSize: 14, color: '#64748b', marginTop: 2 },
  notifButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  notifDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, backgroundColor: '#ffffff', borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 14 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#1e293b' },
  filterButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#eef2ff', justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#475569', marginBottom: 12 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#64748b', fontSize: 16, marginTop: 12 },
});
