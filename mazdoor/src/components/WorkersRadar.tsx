import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LatLng } from '../data/geo';
import { skillById } from '../data/skills';
import type { Row } from '../screens/FindWorkers';
import { colors } from '../theme';
import { useT } from '../i18n';

type Props = { center: LatLng; radiusKm: number; workers: Row[]; onSelect: (w: Row) => void };

/**
 * Map without native maps: plots workers around you by direction and distance.
 * Used in the Expo Snack build, where react-native-maps cannot be bundled.
 */
export default function WorkersRadar({ center, radiusKm, workers, onSelect }: Props) {
  const [size, setSize] = useState(0);
  const { t } = useT();
  const r = size / 2 - 22;
  const kmPerDegLon = 111 * Math.cos((center.latitude * Math.PI) / 180);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <View
        onLayout={(e) => setSize(Math.min(e.nativeEvent.layout.width, e.nativeEvent.layout.height))}
        style={{ width: '100%', aspectRatio: 1, maxHeight: '100%', alignItems: 'center', justifyContent: 'center' }}
      >
        {[1, 0.66, 0.33].map((f) => (
          <View
            key={f}
            style={{
              position: 'absolute',
              width: (r * 2 + 4) * f,
              height: (r * 2 + 4) * f,
              borderRadius: r * 2,
              borderWidth: 1.5,
              borderColor: colors.primary,
              backgroundColor: f === 1 ? 'rgba(245,158,11,0.10)' : 'transparent',
            }}
          />
        ))}
        {size > 0 &&
          workers.map((w) => {
            const x = ((w.location.longitude - center.longitude) * kmPerDegLon) / radiusKm;
            const y = ((w.location.latitude - center.latitude) * 111) / radiusKm;
            return (
              <Pressable
                key={w.id}
                onPress={() => onSelect(w)}
                style={{
                  position: 'absolute',
                  left: size / 2 + x * r - 16,
                  top: size / 2 - y * r - 16,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: '#fff',
                  borderWidth: 2,
                  borderColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 15 }}>{skillById(w.skill).icon}</Text>
              </Pressable>
            );
          })}
        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#2563EB', borderWidth: 3, borderColor: '#fff' }} />
        <Text style={{ position: 'absolute', top: 0, fontWeight: '800', color: colors.muted }}>N ↑</Text>
      </View>
      <Text style={{ color: colors.muted, marginTop: 8 }}>
        {t.radarHint(radiusKm)}
      </Text>
    </View>
  );
}
