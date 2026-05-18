import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SearchBar({ value, onChangeText, onFilter }) {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={20} color="#94a3b8" style={styles.icon} />
      <TextInput style={styles.input} placeholder="Rechercher ville, type de bien..." placeholderTextColor="#94a3b8" value={value} onChangeText={onChangeText} />
      {onFilter && (
        <TouchableOpacity style={styles.filterButton} onPress={onFilter}>
          <Ionicons name="options-outline" size={20} color="#4F46E5" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#1e293b' },
  filterButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#eef2ff', justifyContent: 'center', alignItems: 'center' },
});
