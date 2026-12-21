import React, { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { LatLng } from '../data/geo';
import { skillById } from '../data/skills';
import type { Row } from '../screens/FindWorkers';
import { colors } from '../theme';
import { Icon } from './Icon';

type Props = { center: LatLng; radiusKm: number; workers: Row[]; onSelect: (w: Row) => void };

/** Real map (Apple Maps on iPhone) with the search radius and worker pins. */
export default function WorkersMap({ center, radiusKm, workers, onSelect }: Props) {
  const mapRef = useRef<MapView>(null);
  const delta = (radiusKm / 111) * 2.6;
  useEffect(() => {
    mapRef.current?.animateToRegion({ ...center, latitudeDelta: delta, longitudeDelta: delta }, 400);
  }, [center, delta]);

  return (
    <MapView ref={mapRef} style={{ flex: 1 }} showsUserLocation initialRegion={{ ...center, latitudeDelta: delta, longitudeDelta: delta }}>
      <Circle center={center} radius={radiusKm * 1000} strokeColor={colors.primaryDark} fillColor="rgba(245,158,11,0.12)" />
      {workers.map((w) => (
        <Marker key={w.id} coordinate={w.location} onPress={() => onSelect(w)}>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 5, borderWidth: 2, borderColor: colors.primary }}>
            <Icon name={skillById(w.skill).icon} size={18} />
          </View>
        </Marker>
      ))}
    </MapView>
  );
}
