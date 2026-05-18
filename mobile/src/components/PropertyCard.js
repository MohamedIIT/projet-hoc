import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Photos Unsplash de haute qualité selon le type de bien
const FALLBACK_IMAGES = {
  villa:       'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&q=80',
  studio:      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80',
  duplex:      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80',
  appartement: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80',
  default:     'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80',
};

function getFallbackImage(title = '') {
  const t = title.toLowerCase();
  if (t.includes('villa'))       return FALLBACK_IMAGES.villa;
  if (t.includes('studio'))      return FALLBACK_IMAGES.studio;
  if (t.includes('duplex'))      return FALLBACK_IMAGES.duplex;
  if (t.includes('appartement')) return FALLBACK_IMAGES.appartement;
  return FALLBACK_IMAGES.default;
}

function getPhotoUrl(property) {
  try {
    // photos peut être un tableau ou une chaîne JSON
    let photos = property.photos;
    if (typeof photos === 'string') photos = JSON.parse(photos);
    if (Array.isArray(photos) && photos.length > 0) return photos[0];
  } catch (_) {}
  return getFallbackImage(property.title);
}

export default function PropertyCard({ property, onPress }) {
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);
  const photoUrl = getPhotoUrl(property);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* ── Photo ── */}
      <View style={styles.photoContainer}>
        {!error ? (
          <>
            <Image
              source={{ uri: photoUrl }}
              style={styles.photo}
              resizeMode="cover"
              onLoad={() => setLoading(false)}
              onError={() => { setError(true); setLoading(false); }}
            />
            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color="#4F46E5" size="small" />
              </View>
            )}
          </>
        ) : (
          <View style={styles.errorPlaceholder}>
            <MaterialCommunityIcons name="image-broken-variant" size={32} color="#94a3b8" />
          </View>
        )}

        {/* Badge prix */}
        <View style={styles.priceBadge}>
          <Text style={styles.priceText}>{property.price?.toLocaleString()} TND</Text>
        </View>

        {/* Badge statut */}
        <View style={[styles.statusBadge, property.status === 'LIBRE' ? styles.badgeGreen : styles.badgeBlue]}>
          <View style={[styles.statusDotSmall, property.status === 'LIBRE' ? styles.dotGreen : styles.dotBlue]} />
          <Text style={styles.statusText}>{property.status === 'LIBRE' ? 'Libre' : 'Occupé'}</Text>
        </View>
      </View>

      {/* ── Infos ── */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-sharp" size={14} color="#4F46E5" />
          <Text style={styles.locationText}>{property.city}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.features}>
          <View style={styles.feature}>
            <MaterialCommunityIcons name="bed-outline" size={16} color="#7C3AED" />
            <Text style={styles.featureText}>{property.rooms || '–'} pcs</Text>
          </View>
          <View style={styles.featureSep} />
          <View style={styles.feature}>
            <MaterialCommunityIcons name="vector-square" size={15} color="#7C3AED" />
            <Text style={styles.featureText}>{property.surface || '–'} m²</Text>
          </View>
          <View style={styles.featureSep} />
          <View style={styles.feature}>
            <MaterialCommunityIcons name="tag-outline" size={15} color="#7C3AED" />
            <Text style={styles.featureText}>{property.type || 'Bien'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  photoContainer: {
    height: 180,
    backgroundColor: '#e0e7ff',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e7ff',
  },
  errorPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
  },
  priceBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  priceText: { color: 'white', fontWeight: '800', fontSize: 15 },
  statusBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeGreen: { backgroundColor: 'rgba(34,197,94,0.18)' },
  badgeBlue:  { backgroundColor: 'rgba(79,70,229,0.15)' },
  statusDotSmall: { width: 6, height: 6, borderRadius: 3 },
  dotGreen: { backgroundColor: '#16a34a' },
  dotBlue:  { backgroundColor: '#4F46E5' },
  statusText: { fontSize: 11, fontWeight: '700', color: '#1e293b' },
  info: { padding: 14 },
  title: { fontSize: 17, fontWeight: '800', color: '#1e293b', marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  locationText: { fontSize: 13, color: '#475569', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 10 },
  features: { flexDirection: 'row', alignItems: 'center' },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  featureText: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  featureSep: { width: 1, height: 14, backgroundColor: '#e2e8f0', marginHorizontal: 10 },
});
