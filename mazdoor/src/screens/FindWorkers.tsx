import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { Button, Card, Chip, ChipRow } from '../components/ui';
import { callNumber, openDirections, whatsapp } from '../components/contact';
import { LatLng, distanceKm, formatKm } from '../data/geo';
import { RADIUS_OPTIONS, SKILLS, SkillId, skillById } from '../data/skills';
import { Worker, getWorkers } from '../data/store';
import { useFocusData } from '../hooks/useFocusData';
import { colors, radius as R } from '../theme';

type Row = Worker & { distance: number };

export default function FindWorkers({ coords, place }: { coords: LatLng; place: string }) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [skill, setSkill] = useState<SkillId | 'all'>('all');
  const [radiusKm, setRadiusKm] = useState(10);
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [sort, setSort] = useState<'distance' | 'rate' | 'rating'>('distance');
  const [selected, setSelected] = useState<Row | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const mapRef = useRef<MapView>(null);

  const load = useCallback(async () => setWorkers(await getWorkers()), []);
  useFocusData(load);

  const rows: Row[] = useMemo(() => {
    const list = workers
      .filter((w) => !w.isMe)
      .map((w) => ({ ...w, distance: distanceKm(coords, w.location) }))
      .filter((w) => w.distance <= radiusKm)
      .filter((w) => skill === 'all' || w.skill === skill)
      .filter((w) => !onlyAvailable || w.available);
    const by = {
      distance: (a: Row, b: Row) => a.distance - b.distance,
      rate: (a: Row, b: Row) => a.dailyRate - b.dailyRate,
      rating: (a: Row, b: Row) => b.rating - a.rating,
    }[sort];
    return list.sort(by);
  }, [workers, coords, radiusKm, skill, onlyAvailable, sort]);

  const delta = (radiusKm / 111) * 2.6;
  useEffect(() => {
    mapRef.current?.animateToRegion({ ...coords, latitudeDelta: delta, longitudeDelta: delta }, 400);
  }, [coords, delta, view]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.header}>
        <Text style={styles.loc} numberOfLines={1}>📍 {place || 'Location...'}</Text>
        <Text style={styles.h1}>Qareeb mazdoor</Text>
      </View>

      <ChipRow>
        <Chip label="Sab" active={skill === 'all'} onPress={() => setSkill('all')} />
        {SKILLS.map((s) => (
          <Chip key={s.id} label={`${s.icon} ${s.label}`} active={skill === s.id} onPress={() => setSkill(s.id)} />
        ))}
      </ChipRow>

      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Fasla:</Text>
        {RADIUS_OPTIONS.map((r) => (
          <Pressable key={r} onPress={() => setRadiusKm(r)} style={[styles.radius, radiusKm === r && styles.radiusActive]}>
            <Text style={[styles.radiusText, radiusKm === r && { color: '#fff' }]}>{r}km</Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.filterRow, { justifyContent: 'space-between' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Switch value={onlyAvailable} onValueChange={setOnlyAvailable} trackColor={{ true: colors.green }} />
          <Text style={styles.filterLabel}>Sirf available</Text>
        </View>
        <View style={styles.toggle}>
          {(['list', 'map'] as const).map((v) => (
            <Pressable key={v} onPress={() => setView(v)} style={[styles.toggleBtn, view === v && styles.toggleActive]}>
              <Text style={[styles.toggleText, view === v && { color: '#fff' }]}>{v === 'list' ? '☰ List' : '🗺 Map'}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {view === 'list' ? (
        <FlatList
          data={rows}
          keyExtractor={(w) => w.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 30 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          ListHeaderComponent={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Text style={{ color: colors.muted, flex: 1 }}>{rows.length} mazdoor {radiusKm} km ke andar</Text>
              {(['distance', 'rate', 'rating'] as const).map((s) => (
                <Pressable key={s} onPress={() => setSort(s)}>
                  <Text style={[styles.sort, sort === s && styles.sortActive]}>
                    {s === 'distance' ? 'Qareeb' : s === 'rate' ? 'Sasta' : 'Rating'}
                  </Text>
                </Pressable>
              ))}
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.empty}>Is fasle mein koi mazdoor nahi mila. Fasla barha kar dekhein.</Text>
          }
          renderItem={({ item }) => <WorkerCard w={item} onPress={() => setSelected(item)} />}
        />
      ) : (
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          showsUserLocation
          initialRegion={{ ...coords, latitudeDelta: delta, longitudeDelta: delta }}
        >
          <Circle center={coords} radius={radiusKm * 1000} strokeColor={colors.primaryDark} fillColor="rgba(245,158,11,0.12)" />
          {rows.map((w) => (
            <Marker key={w.id} coordinate={w.location} onPress={() => setSelected(w)}>
              <View style={styles.pin}>
                <Text style={{ fontSize: 18 }}>{skillById(w.skill).icon}</Text>
              </View>
            </Marker>
          ))}
        </MapView>
      )}

      <WorkerSheet w={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

function WorkerCard({ w, onPress }: { w: Row; onPress: () => void }) {
  const s = skillById(w.skill);
  return (
    <Pressable onPress={onPress}>
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 26 }}>{s.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{w.name}</Text>
          <Text style={styles.meta}>
            {s.label} · {w.experienceYears} saal · ⭐ {w.rating.toFixed(1)}
          </Text>
          <Text style={styles.meta}>📍 {formatKm(w.distance)} door</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.rate}>Rs {w.dailyRate.toLocaleString()}</Text>
          <Text style={styles.meta}>/din</Text>
          <Text style={[styles.badge, { color: w.available ? colors.green : colors.red }]}>
            ● {w.available ? 'Available' : 'Busy'}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

function WorkerSheet({ w, onClose }: { w: Row | null; onClose: () => void }) {
  if (!w) return null;
  const s = skillById(w.skill);
  return (
    <Modal transparent animationType="slide" visible onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.grabber} />
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={[styles.avatar, { width: 64, height: 64 }]}>
            <Text style={{ fontSize: 34 }}>{s.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { fontSize: 22 }]}>{w.name}</Text>
            <Text style={styles.meta}>
              {s.label} ({s.urdu})
            </Text>
          </View>
        </View>
        <View style={styles.stats}>
          <Stat k="Dihari" v={`Rs ${w.dailyRate.toLocaleString()}`} />
          <Stat k="Rating" v={`⭐ ${w.rating.toFixed(1)}`} />
          <Stat k="Kaam kiye" v={`${w.jobsDone}`} />
          <Stat k="Fasla" v={formatKm(w.distance)} />
        </View>
        <Text style={[styles.meta, { marginBottom: 14 }]}>
          Tajurba: {w.experienceYears} saal · {w.available ? '🟢 Abhi available' : '🔴 Abhi busy'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="📞 Call" onPress={() => callNumber(w.phone)} style={{ flex: 1 }} variant="green" />
          <Button
            title="WhatsApp"
            onPress={() => whatsapp(w.phone, `Assalam o Alaikum ${w.name}, Mazdoor app se rabta kar raha hoon. Kaam ke liye available hain?`)}
            style={{ flex: 1 }}
            variant="whatsapp"
          />
        </View>
        <Button
          title="🧭 Raasta dekhein"
          variant="outline"
          onPress={() => openDirections(w.location.latitude, w.location.longitude)}
          style={{ marginTop: 10 }}
        />
      </View>
    </Modal>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontWeight: '800', color: colors.text }}>{v}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{k}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  loc: { color: colors.muted, fontWeight: '600' },
  h1: { fontSize: 28, fontWeight: '900', color: colors.text },
  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, marginTop: 12 },
  filterLabel: { fontWeight: '700', color: colors.text },
  radius: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: R.pill, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border },
  radiusActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  radiusText: { fontWeight: '700', color: colors.text, fontSize: 13 },
  toggle: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: R.pill, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  toggleBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  toggleActive: { backgroundColor: colors.dark },
  toggleText: { fontWeight: '700', color: colors.text },
  sort: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  sortActive: { color: colors.primaryDark, textDecorationLine: 'underline' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 30 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '800', color: colors.text },
  meta: { color: colors.muted, marginTop: 2 },
  rate: { fontSize: 16, fontWeight: '800', color: colors.text },
  badge: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  pin: { backgroundColor: '#fff', borderRadius: 20, padding: 5, borderWidth: 2, borderColor: colors.primary },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
  grabber: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 16 },
  stats: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: R.md, paddingVertical: 12, marginVertical: 16 },
});
