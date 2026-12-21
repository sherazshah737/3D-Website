import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LatLng } from '../data/geo';
import { skillById } from '../data/skills';
import type { Row } from '../screens/FindWorkers';
import { colors } from '../theme';
import { Icon } from './Icon';
import { useT } from '../i18n';

type Props = { center: LatLng; radiusKm: number; workers: Row[]; onSelect: (w: Row) => void };

/**
 * Map without native maps: plots workers around you by direction and distance
 * on a light street-grid background. Used in the Expo Snack build and on web,
 * where react-native-maps is not available, and as SafeMap's fallback.
 */
export default function WorkersRadar({ center, radiusKm, workers, onSelect }: Props) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const { t } = useT();
  const cx = box.w / 2;
  const cy = box.h / 2 - 10;
  const r = Math.max(0, Math.min(box.w, box.h - 20) / 2 - 22);
  const kmPerDegLon = 111 * Math.cos((center.latitude * Math.PI) / 180);
  const GRID = 34;

  return (
    <View
      style={{ flex: 1, backgroundColor: '#EEF1EA', overflow: 'hidden' }}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {/* street grid */}
      {box.w > 0 &&
        Array.from({ length: Math.ceil(box.w / GRID) + 1 }, (_, i) => (
          <View key={`v${i}`} style={{ position: 'absolute', left: i * GRID + (i % 3 === 0 ? 0 : 6), top: 0, bottom: 0, width: i % 3 === 0 ? 5 : 2, backgroundColor: '#fff' }} />
        ))}
      {box.h > 0 &&
        Array.from({ length: Math.ceil(box.h / GRID) + 1 }, (_, i) => (
          <View key={`h${i}`} style={{ position: 'absolute', top: i * GRID + (i % 2 === 0 ? 0 : 8), left: 0, right: 0, height: i % 3 === 1 ? 5 : 2, backgroundColor: '#fff' }} />
        ))}
      <View style={{ position: 'absolute', right: -30, top: -20, width: 120, height: 110, borderRadius: 30, backgroundColor: '#DCEBD3', transform: [{ rotate: '12deg' }] }} />
      <View style={{ position: 'absolute', left: -40, bottom: -10, width: 90, height: 160, borderRadius: 40, backgroundColor: '#CFE3F2' }} />

      {/* range rings */}
      {r > 0 &&
        [1, 0.5].map((f) => (
          <View
            key={f}
            style={{
              position: 'absolute',
              left: cx - r * f,
              top: cy - r * f,
              width: r * 2 * f,
              height: r * 2 * f,
              borderRadius: r * f,
              borderWidth: 1.5,
              borderColor: colors.greenBorder,
              backgroundColor: f === 1 ? 'rgba(47,160,90,0.08)' : 'transparent',
            }}
          />
        ))}

      {/* workers */}
      {r > 0 &&
        workers.map((w) => {
          const x = ((w.location.longitude - center.longitude) * kmPerDegLon) / radiusKm;
          const y = ((w.location.latitude - center.latitude) * 111) / radiusKm;
          return (
            <Pressable
              key={w.id}
              onPress={() => onSelect(w)}
              style={{
                position: 'absolute',
                left: cx + x * r - 17,
                top: cy - y * r - 17,
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#fff',
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOpacity: 0.15,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
                elevation: 3,
              }}
            >
              <Icon name={skillById(w.skill).icon} size={17} />
            </Pressable>
          );
        })}

      {/* you */}
      {r > 0 && (
        <>
          <View style={{ position: 'absolute', left: cx - 26, top: cy - 26, width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(47,160,90,0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.green, borderWidth: 3, borderColor: '#fff' }} />
          </View>
          <View style={{ position: 'absolute', left: cx - 50, top: cy - 62, width: 100, alignItems: 'center' }}>
            <Text style={{ backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, overflow: 'hidden', fontSize: 12, fontWeight: '600', color: colors.text }}>
              {t.youAreHere}
            </Text>
          </View>
        </>
      )}

      <Text style={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center', color: colors.muted, fontSize: 12, fontWeight: '600' }}>
        {t.radarHint(radiusKm)}
      </Text>
    </View>
  );
}
