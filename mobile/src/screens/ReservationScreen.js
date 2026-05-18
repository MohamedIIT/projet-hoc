import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ReservationScreen({ route, navigation }) {
  const { property } = route.params;
  const today = new Date();
  const defaultEnd = new Date(today);
  defaultEnd.setFullYear(defaultEnd.getFullYear() + 1);

  const [startDate, setStartDate] = useState(today.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(defaultEnd.toISOString().split('T')[0]);
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState('12');

  const monthlyPrice = property.price || 0;
  const months = parseInt(duration) || 1;
  const totalPrice = monthlyPrice * months;
  const deposit = monthlyPrice * 2;
  const agencyFee = Math.round(monthlyPrice * 0.5);
  const grandTotal = totalPrice + deposit + agencyFee;

  const updateDuration = (value) => {
    setDuration(value);
    const m = parseInt(value) || 1;
    const end = new Date(startDate);
    end.setMonth(end.getMonth() + m);
    setEndDate(end.toISOString().split('T')[0]);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Property Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconContainer}>
            <Ionicons name="home" size={24} color="#4F46E5" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryTitle}>{property.title}</Text>
            <Text style={styles.summarySubtitle}>{property.city} • {property.rooms || '–'} pcs • {property.surface || '–'} m²</Text>
          </View>
          <View>
            <Text style={styles.summaryPrice}>{monthlyPrice.toLocaleString()} TND</Text>
            <Text style={styles.summaryUnit}>/mois</Text>
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Durée de location</Text>
          <View style={styles.durationRow}>
            {['3', '6', '12', '24'].map((val) => (
              <TouchableOpacity
                key={val}
                style={[styles.durationBtn, duration === val && styles.durationBtnActive]}
                onPress={() => updateDuration(val)}
              >
                <Text style={[styles.durationText, duration === val && styles.durationTextActive]}>{val} mois</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Dates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Période</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateCard}>
              <Ionicons name="calendar-outline" size={18} color="#4F46E5" />
              <View>
                <Text style={styles.dateLabel}>Début</Text>
                <Text style={styles.dateValue}>{startDate}</Text>
              </View>
            </View>
            <Ionicons name="arrow-forward" size={18} color="#94a3b8" />
            <View style={styles.dateCard}>
              <Ionicons name="calendar-outline" size={18} color="#7C3AED" />
              <View>
                <Text style={styles.dateLabel}>Fin</Text>
                <Text style={styles.dateValue}>{endDate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Message au propriétaire (optionnel)</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Ex: Je suis intéressé par votre bien, disponible dès le mois prochain..."
            placeholderTextColor="#94a3b8"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Cost Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Récapitulatif des coûts</Text>
          <View style={styles.costCard}>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Loyer ({months} mois × {monthlyPrice.toLocaleString()} TND)</Text>
              <Text style={styles.costValue}>{totalPrice.toLocaleString()} TND</Text>
            </View>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Caution (2 mois)</Text>
              <Text style={styles.costValue}>{deposit.toLocaleString()} TND</Text>
            </View>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Frais d'agence</Text>
              <Text style={styles.costValue}>{agencyFee.toLocaleString()} TND</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.costRow}>
              <Text style={styles.totalLabel}>Total à payer</Text>
              <Text style={styles.totalValue}>{grandTotal.toLocaleString()} TND</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <View style={styles.footerInfo}>
          <Text style={styles.footerPrice}>{grandTotal.toLocaleString()} TND</Text>
          <Text style={styles.footerLabel}>Total</Text>
        </View>
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => navigation.navigate('Payment', {
            property,
            startDate,
            endDate,
            message,
            months,
            totalPrice,
            deposit,
            agencyFee,
            grandTotal,
          })}
        >
          <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.continueButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.continueText}>Continuer au paiement</Text>
            <Ionicons name="arrow-forward" size={18} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  content: { padding: 20, paddingBottom: 120 },
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff',
    borderRadius: 16, padding: 16, marginBottom: 24, gap: 14,
    borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8,
  },
  summaryIconContainer: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#eef2ff', justifyContent: 'center', alignItems: 'center' },
  summaryTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 2 },
  summarySubtitle: { fontSize: 13, color: '#64748b' },
  summaryPrice: { fontSize: 18, fontWeight: '800', color: '#4F46E5', textAlign: 'right' },
  summaryUnit: { fontSize: 12, color: '#64748b', textAlign: 'right' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  durationRow: { flexDirection: 'row', gap: 10 },
  durationBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  durationBtnActive: { borderColor: '#4F46E5', backgroundColor: '#eef2ff' },
  durationText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  durationTextActive: { color: '#4F46E5' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#ffffff', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#e2e8f0',
  },
  dateLabel: { fontSize: 11, color: '#64748b' },
  dateValue: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  messageInput: {
    backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0',
    padding: 14, fontSize: 14, color: '#1e293b', minHeight: 80, textAlignVertical: 'top',
  },
  costCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#e2e8f0' },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  costLabel: { fontSize: 14, color: '#475569' },
  costValue: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 6 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  totalValue: { fontSize: 18, fontWeight: '800', color: '#4F46E5' },
  footer: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 36,
    borderTopWidth: 1, borderTopColor: '#e2e8f0', backgroundColor: '#ffffff',
  },
  footerInfo: { alignItems: 'center' },
  footerPrice: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  footerLabel: { fontSize: 11, color: '#64748b' },
  continueButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, borderRadius: 14,
    shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
  },
  continueText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
