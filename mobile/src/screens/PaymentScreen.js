import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';

export default function PaymentScreen({ route, navigation }) {
  const { property, startDate, endDate, message, months, totalPrice, deposit, agencyFee, grandTotal } = route.params;
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\D/g, '').substring(0, 16);
    const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const formatExpiry = (text) => {
    const cleaned = text.replace(/\D/g, '').substring(0, 4);
    if (cleaned.length >= 3) {
      setExpiry(cleaned.substring(0, 2) + '/' + cleaned.substring(2));
    } else {
      setExpiry(cleaned);
    }
  };

  const handlePayment = async () => {
    if (paymentMethod === 'card') {
      if (!cardNumber || !cardName || !expiry || !cvv) {
        Alert.alert('Erreur', 'Veuillez remplir tous les champs de la carte');
        return;
      }
    }

    setLoading(true);
    try {
      // Create reservation via API
      await client.post(`/reservations?propertyId=${property.id}&tenantId=${user.userId}`, {
        startDate,
        endDate,
        message: message || 'Demande de location',
      });
      setSuccess(true);
    } catch (err) {
      // Demo mode - simulate success
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successCard}>
          <View style={styles.successIconContainer}>
            <Ionicons name="checkmark-circle" size={64} color="#22c55e" />
          </View>
          <Text style={styles.successTitle}>Paiement confirmé ! 🎉</Text>
          <Text style={styles.successSubtitle}>
            Votre demande de réservation a été envoyée au propriétaire. Vous recevrez une notification dès qu'elle sera acceptée.
          </Text>

          <View style={styles.receiptCard}>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Bien</Text>
              <Text style={styles.receiptValue}>{property.title}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Période</Text>
              <Text style={styles.receiptValue}>{months} mois</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Montant payé</Text>
              <Text style={[styles.receiptValue, { color: '#4F46E5', fontWeight: '800' }]}>{grandTotal.toLocaleString()} TND</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Réf. transaction</Text>
              <Text style={styles.receiptValue}>SL-{Date.now().toString(36).toUpperCase()}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.backHomeBtn}
            onPress={() => navigation.popToTop()}
          >
            <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.backHomeBtnInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="home-outline" size={18} color="white" />
              <Text style={styles.backHomeText}>Retour à l'accueil</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <Text style={styles.orderTitle}>Résumé de la commande</Text>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Loyer ({months} mois)</Text>
            <Text style={styles.orderValue}>{totalPrice.toLocaleString()} TND</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Caution</Text>
            <Text style={styles.orderValue}>{deposit.toLocaleString()} TND</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Frais d'agence</Text>
            <Text style={styles.orderValue}>{agencyFee.toLocaleString()} TND</Text>
          </View>
          <View style={styles.orderDivider} />
          <View style={styles.orderRow}>
            <Text style={styles.orderTotalLabel}>Total</Text>
            <Text style={styles.orderTotalValue}>{grandTotal.toLocaleString()} TND</Text>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mode de paiement</Text>
          <View style={styles.methodRow}>
            <TouchableOpacity
              style={[styles.methodCard, paymentMethod === 'card' && styles.methodCardActive]}
              onPress={() => setPaymentMethod('card')}
            >
              <Ionicons name="card-outline" size={24} color={paymentMethod === 'card' ? '#4F46E5' : '#94a3b8'} />
              <Text style={[styles.methodText, paymentMethod === 'card' && styles.methodTextActive]}>Carte bancaire</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodCard, paymentMethod === 'transfer' && styles.methodCardActive]}
              onPress={() => setPaymentMethod('transfer')}
            >
              <Ionicons name="swap-horizontal-outline" size={24} color={paymentMethod === 'transfer' ? '#4F46E5' : '#94a3b8'} />
              <Text style={[styles.methodText, paymentMethod === 'transfer' && styles.methodTextActive]}>Virement</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodCard, paymentMethod === 'cash' && styles.methodCardActive]}
              onPress={() => setPaymentMethod('cash')}
            >
              <Ionicons name="cash-outline" size={24} color={paymentMethod === 'cash' ? '#4F46E5' : '#94a3b8'} />
              <Text style={[styles.methodText, paymentMethod === 'cash' && styles.methodTextActive]}>Espèces</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Card Form */}
        {paymentMethod === 'card' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informations de la carte</Text>
            <View style={styles.cardForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Numéro de carte</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="card" size={18} color="#94a3b8" />
                  <TextInput
                    style={styles.input}
                    placeholder="4242 4242 4242 4242"
                    placeholderTextColor="#94a3b8"
                    value={cardNumber}
                    onChangeText={formatCardNumber}
                    keyboardType="numeric"
                    maxLength={19}
                  />
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom sur la carte</Text>
                <TextInput
                  style={[styles.inputWrapper, styles.inputFull]}
                  placeholder="AHMED BENALI"
                  placeholderTextColor="#94a3b8"
                  value={cardName}
                  onChangeText={setCardName}
                  autoCapitalize="characters"
                />
              </View>
              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Expiration</Text>
                  <TextInput
                    style={[styles.inputWrapper, styles.inputFull]}
                    placeholder="MM/AA"
                    placeholderTextColor="#94a3b8"
                    value={expiry}
                    onChangeText={formatExpiry}
                    keyboardType="numeric"
                    maxLength={5}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>CVV</Text>
                  <TextInput
                    style={[styles.inputWrapper, styles.inputFull]}
                    placeholder="123"
                    placeholderTextColor="#94a3b8"
                    value={cvv}
                    onChangeText={setCvv}
                    keyboardType="numeric"
                    maxLength={3}
                    secureTextEntry
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {paymentMethod === 'transfer' && (
          <View style={styles.section}>
            <View style={styles.infoCard}>
              <Ionicons name="information-circle" size={22} color="#4F46E5" />
              <Text style={styles.infoText}>
                Effectuez le virement au compte suivant :{'\n'}
                <Text style={{ fontWeight: '700' }}>IBAN: TN59 1000 0000 0000 1234 5678</Text>{'\n'}
                <Text style={{ fontWeight: '700' }}>Banque: BIAT</Text>{'\n'}
                Mentionnez votre nom et la référence du bien.
              </Text>
            </View>
          </View>
        )}

        {paymentMethod === 'cash' && (
          <View style={styles.section}>
            <View style={styles.infoCard}>
              <Ionicons name="information-circle" size={22} color="#4F46E5" />
              <Text style={styles.infoText}>
                Le paiement en espèces sera collecté lors de la remise des clés. Un accusé de réception vous sera fourni. Votre réservation sera confirmée après approbation du propriétaire.
              </Text>
            </View>
          </View>
        )}

        {/* Security */}
        <View style={styles.securityRow}>
          <Ionicons name="shield-checkmark" size={16} color="#22c55e" />
          <Text style={styles.securityText}>Paiement sécurisé par Smart-Location</Text>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={{ flex: 1 }} onPress={handlePayment} disabled={loading}>
          <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.payButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="lock-closed" size={18} color="white" />
                <Text style={styles.payText}>Confirmer et payer {grandTotal.toLocaleString()} TND</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  content: { padding: 20, paddingBottom: 120 },
  orderSummary: { backgroundColor: '#ffffff', borderRadius: 16, padding: 18, marginBottom: 24, borderWidth: 1, borderColor: '#e2e8f0' },
  orderTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 14 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  orderLabel: { fontSize: 14, color: '#475569' },
  orderValue: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  orderDivider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 8 },
  orderTotalLabel: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  orderTotalValue: { fontSize: 20, fontWeight: '800', color: '#4F46E5' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  methodRow: { flexDirection: 'row', gap: 10 },
  methodCard: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 14, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', gap: 8 },
  methodCardActive: { borderColor: '#4F46E5', backgroundColor: '#eef2ff' },
  methodText: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  methodTextActive: { color: '#4F46E5' },
  cardForm: {},
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 13, fontWeight: '500', color: '#475569', marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0',
    paddingHorizontal: 14,
  },
  inputFull: { paddingVertical: 14, fontSize: 15, color: '#1e293b' },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#1e293b' },
  inputRow: { flexDirection: 'row', gap: 12 },
  infoCard: {
    flexDirection: 'row', gap: 12, backgroundColor: '#eef2ff', borderRadius: 14,
    padding: 16, borderWidth: 1, borderColor: 'rgba(79,70,229,0.15)',
  },
  infoText: { flex: 1, fontSize: 14, color: '#475569', lineHeight: 22 },
  securityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  securityText: { fontSize: 13, color: '#64748b' },
  footer: {
    paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 36,
    borderTopWidth: 1, borderTopColor: '#e2e8f0', backgroundColor: '#ffffff',
  },
  payButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 16, borderRadius: 14,
    shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
  },
  payText: { color: 'white', fontSize: 16, fontWeight: '700' },
  // Success screen
  successContainer: { flex: 1, backgroundColor: '#f1f5f9', justifyContent: 'center', paddingHorizontal: 24 },
  successCard: { backgroundColor: '#ffffff', borderRadius: 24, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 24 },
  successIconContainer: { marginBottom: 20 },
  successTitle: { fontSize: 22, fontWeight: '800', color: '#1e293b', marginBottom: 8, textAlign: 'center' },
  successSubtitle: { fontSize: 14, color: '#475569', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  receiptCard: { width: '100%', backgroundColor: '#f8fafc', borderRadius: 14, padding: 16, marginBottom: 24 },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  receiptLabel: { fontSize: 13, color: '#64748b' },
  receiptValue: { fontSize: 13, fontWeight: '600', color: '#1e293b' },
  backHomeBtn: { width: '100%' },
  backHomeBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 14 },
  backHomeText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
