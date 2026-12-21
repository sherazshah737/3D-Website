import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SafeMap from '../components/SafeMap';
import WorkVideo from '../components/WorkVideo';
import { Avatar, Button, Dot, Pill, SectionHeader } from '../components/ui';
import { Icon, IconName } from '../components/Icon';
import { callNumber, openDirections, whatsapp } from '../components/contact';
import { LatLng, distanceKm, formatKm } from '../data/geo';
import { RADIUS_OPTIONS, SKILLS, SkillId, skillById, skillName } from '../data/skills';
import { Worker, getWorkers } from '../data/store';
import { useFocusData } from '../hooks/useFocusData';
import { useT } from '../i18n';
import { colors, radius as R, shadow } from '../theme';

export type Row = Worker & { distance: number };

export default function FindWorkers({ coords, place }: { coords: LatLng; place: string }) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [skill, setSkill] = useState<SkillId | 'all'>('all');
  const [radiusKm, setRadiusKm] = useState(10);
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [sort, setSort] = useState<'distance' | 'rate' | 'rating'>('distance');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Row | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { t, lang } = useT();

  const load = useCallback(async () => setWorkers(await getWorkers()), []);
  useFocusData(load);

  const rows: Row[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = workers
      .map((w) => ({ ...w, distance: distanceKm(coords, w.location) }))
      .filter((w) => w.distance <= radiusKm)
      .filter((w) => skill === 'all' || w.skill === skill)
      .filter((w) => !onlyAvailable || w.available)
      .filter((w) => {
        if (!q) return true;
        const s = skillById(w.skill);
        return [w.name, s.label, s.roman, s.urdu].some((x) => x.toLowerCase().includes(q));
      });
    const by = {
      distance: (a: Row, b: Row) => a.distance - b.distance,
      rate: (a: Row, b: Row) => a.dailyRate - b.dailyRate,
      rating: (a: Row, b: Row) => b.rating - a.rating,
    }[sort];
    return list.sort(by);
  }, [workers, coords, radiusKm, skill, onlyAvailable, sort, query]);

  const selected = rows.find((w) => w.id === selectedId) ?? null;
  const nearest = rows.length ? Math.min(...rows.map((r) => r.distance)) : null;

  const header = (
    <View>
      {/* Brand + location */}
      <View style={styles.topRow}>
        <Text style={styles.brand}>Mazdoor</Text>
        <Pill icon="navigation" label={place || t.location} chevron />
      </View>
      <Text style={styles.title}>{t.homeTitle}</Text>

      {/* Search */}
      <View style={styles.search}>
        <Icon name="search" size={20} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.searchPh}
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
          returnKeyType="search"
        />
        <Pressable onPress={() => setOnlyAvailable((v) => !v)} style={styles.nowPill}>
          <Icon name="clock" size={15} />
          <Text style={styles.nowText}>{onlyAvailable ? t.nowOnly : t.anyone}</Text>
          <Icon name="chevron-down" size={15} />
        </Pressable>
      </View>

      {/* Skill tiles */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
        <SkillTile icon="layout-grid" label={t.all} active={skill === 'all'} onPress={() => setSkill('all')} />
        {SKILLS.map((s) => (
          <SkillTile key={s.id} icon={s.icon} label={skillName(s.id, lang)} active={skill === s.id} onPress={() => setSkill(s.id)} />
        ))}
      </ScrollView>

      {/* Distance */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.distanceRow}>
        <Text style={styles.distLabel}>{t.distance}</Text>
        {RADIUS_OPTIONS.map((r) => (
          <Pressable key={r} onPress={() => setRadiusKm(r)} style={[styles.radius, radiusKm === r && styles.radiusActive]}>
            <Text style={[styles.radiusText, radiusKm === r && { color: '#fff' }]}>{r} km</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Nearby map / radar card */}
      <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
        <SectionHeader
          title={t.nearbyWorkers}
          right={nearest !== null ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dot /><Text style={styles.away}>{t.away(formatKm(nearest))}</Text></View> : undefined}
        />
        <View style={styles.mapCard}>
          <SafeMap center={coords} radiusKm={radiusKm} workers={rows} onSelect={(w) => setSelectedId(w.id)} />
        </View>
      </View>

      {/* Choose a worker */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
        <Text style={styles.h2}>{t.chooseWorker}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2, marginBottom: 12 }}>
          <Text style={[styles.meta, { flex: 1 }]}>{t.workersWithin(rows.length, radiusKm)}</Text>
          {(['distance', 'rate', 'rating'] as const).map((s) => (
            <Pressable key={s} onPress={() => setSort(s)} style={[styles.sortPill, sort === s && styles.sortActive]}>
              <Text style={[styles.sortText, sort === s && { color: colors.text }]}>
                {s === 'distance' ? t.sortNear : s === 'rate' ? t.sortCheap : t.sortRating}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={rows}
        keyExtractor={(w) => w.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: selected ? 110 : 30 }}
        keyboardShouldPersistTaps="handled"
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
        ListEmptyComponent={<Text style={styles.empty}>{t.noWorkers}</Text>}
        renderItem={({ item }) => (
          <WorkerRow
            w={item}
            active={item.id === selectedId}
            onPress={() => (item.id === selectedId ? setSheet(item) : setSelectedId(item.id))}
          />
        )}
      />

      {selected && (
        <View style={styles.bottomBar}>
          <Button title={t.continueWith(selected.name)} onPress={() => setSheet(selected)} />
        </View>
      )}

      <WorkerSheet w={sheet} onClose={() => setSheet(null)} />
    </View>
  );
}

function SkillTile({ icon, label, active, onPress }: { icon: IconName; label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.tile, active && styles.tileActive]}>
      <View style={[styles.tileIcon, active && { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
        <Icon name={icon} size={24} strokeWidth={1.8} />
      </View>
      <View style={styles.tileBottom}>
        <Text style={styles.tileLabel} numberOfLines={1}>
          {label}
        </Text>
        <Icon name="arrow-up-right" size={16} />
      </View>
    </Pressable>
  );
}

function WorkerRow({ w, active, onPress }: { w: Row; active: boolean; onPress: () => void }) {
  const { t, lang } = useT();
  return (
    <Pressable onPress={onPress} style={[styles.row, active && styles.rowActive]}>
      <View>
        <Avatar name={w.name} size={50} />
        <View style={styles.rowIcon}>
          <Icon name={skillById(w.skill).icon} size={13} />
        </View>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name} numberOfLines={1}>
          {w.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {skillName(w.skill, lang)} · {t.away(formatKm(w.distance))}
        </Text>
        <View style={styles.metaRow}>
          <Icon name="star" size={13} color={colors.text} fill={colors.text} />
          <Text style={styles.metaInline}>{w.rating.toFixed(1)}</Text>
          <Dot color={w.available ? colors.green : colors.red} size={7} />
          <Text style={styles.metaInline}>{w.available ? t.available : t.busy}</Text>
          {!!w.video && (
            <>
              <Icon name="video" size={14} color={colors.muted} />
              <Text style={styles.metaInline}>{t.video}</Text>
            </>
          )}
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.price}>Rs {w.dailyRate.toLocaleString()}</Text>
        <Text style={styles.meta}>{t.perDay}</Text>
      </View>
    </Pressable>
  );
}

function WorkerSheet({ w, onClose }: { w: Row | null; onClose: () => void }) {
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  if (!w) return null;
  const s = skillById(w.skill);
  return (
    <Modal transparent animationType="slide" visible onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grabber} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sheetTitle}>{w.available ? t.isAvailable(w.name.split(' ')[0]) : t.isBusy(w.name.split(' ')[0])}</Text>
          <Text style={[styles.meta, { fontSize: 15, marginTop: 2 }]}>{t.aboutAway(formatKm(w.distance))}</Text>

          {/* Highlight card */}
          <View style={styles.meetCard}>
            <Icon name="map-pin" size={22} />
            <View style={{ flex: 1 }}>
              <Text style={styles.meetTitle}>
                Rs {w.dailyRate.toLocaleString()} {t.perDay}
              </Text>
              <Text style={styles.meetSub}>
                {t.expLine(w.experienceYears)} · {w.jobsDone} {t.jobsDone.toLowerCase()}
              </Text>
            </View>
          </View>

          {/* Person */}
          <View style={styles.personRow}>
            <Avatar name={w.name} size={72} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { fontSize: 18 }]}>{w.name}</Text>
              <View style={styles.metaRow}>
                <Icon name="star" size={14} color={colors.text} fill={colors.text} />
                <Text style={styles.metaInline}>{w.rating.toFixed(1)}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'center' }}>
              <View style={styles.skillBadge}>
                <Icon name={s.icon} size={28} strokeWidth={1.8} />
              </View>
              <View style={styles.plate}>
                <Text style={styles.plateText}>
                  {skillName(w.skill, lang)} • {s.urdu}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.metaRow, { marginBottom: 8 }]}>
            <Icon name="video" size={18} />
            <Text style={[styles.h2, { fontSize: 16 }]}>{t.atWork}</Text>
          </View>
          <WorkVideo source={w.video} />

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Button
              title={t.message}
              icon="message-circle"
              variant="soft"
              style={{ flex: 1 }}
              onPress={() => whatsapp(w.phone, t.waToWorker(w.name))}
            />
            <Button title={t.callShort} icon="phone" variant="soft" style={{ flex: 1 }} onPress={() => callNumber(w.phone)} />
          </View>

          <Pressable style={styles.linkRow} onPress={() => openDirections(w.location.latitude, w.location.longitude)}>
            <View style={styles.square} />
            <Text style={[styles.name, { flex: 1, fontSize: 15 }]}>{t.directionsTo(w.name.split(' ')[0])}</Text>
            <Text style={styles.meta}>{formatKm(w.distance)}</Text>
            <Icon name="chevron-right" size={18} color={colors.muted} />
          </Pressable>

          <Pressable onPress={onClose} style={{ alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ color: colors.red, fontWeight: '600' }}>{t.close}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  // shared with NearbyJobs
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14 },
  loc: { color: colors.muted, fontWeight: '600' },
  h1: { fontSize: 30, fontWeight: '800', color: colors.text, letterSpacing: -0.8 },
  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, marginTop: 14 },
  filterLabel: { fontWeight: '700', color: colors.text },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 30, paddingHorizontal: 30 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  rate: { fontSize: 16, fontWeight: '800', color: colors.text },
  radius: { paddingVertical: 7, paddingHorizontal: 11, borderRadius: R.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  radiusActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  radiusText: { fontWeight: '700', color: colors.text, fontSize: 13 },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6 },
  brand: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -1 },
  title: { fontSize: 30, fontWeight: '800', color: colors.text, letterSpacing: -0.8, paddingHorizontal: 20, marginTop: 14 },
  h2: { fontSize: 22, fontWeight: '800', color: colors.text, letterSpacing: -0.4 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.soft,
    borderRadius: R.lg,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 16,
    paddingLeft: 16,
    paddingRight: 8,
    height: 56,
  },
  searchInput: { flex: 1, minWidth: 0, width: 0, fontSize: 16, color: colors.text },
  nowPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.card, borderRadius: R.pill, paddingVertical: 8, paddingHorizontal: 11, ...shadow },
  nowText: { fontWeight: '600', fontSize: 13, color: colors.text },
  tile: { width: 112, height: 116, borderRadius: R.lg, backgroundColor: colors.card, padding: 12, justifyContent: 'space-between', ...shadow },
  tileActive: { backgroundColor: colors.yellow },
  tileIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  metaInline: { color: colors.muted, fontSize: 13, marginRight: 4 },
  skillBadge: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  tileBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  tileLabel: { fontWeight: '700', color: colors.text, fontSize: 14, flexShrink: 1 },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingTop: 16 },
  distLabel: { fontWeight: '700', color: colors.text, marginRight: 2 },
  away: { color: colors.text, fontWeight: '600', fontSize: 13 },
  mapCard: { height: 250, borderRadius: R.xl, overflow: 'hidden', backgroundColor: '#EEF1EA', borderWidth: 1, borderColor: colors.border },
  sortPill: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: R.pill, marginLeft: 4 },
  sortActive: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  sortText: { color: colors.muted, fontWeight: '600', fontSize: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 14,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  rowActive: { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
  rowIcon: { position: 'absolute', right: -4, bottom: -4, backgroundColor: colors.card, borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center', ...shadow },
  price: { fontSize: 16, fontWeight: '800', color: colors.text },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: 16, backgroundColor: colors.bg },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, maxHeight: '88%' },
  grabber: { width: 42, height: 5, borderRadius: 3, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.6 },
  meetCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.yellow, borderRadius: R.lg, padding: 16, marginTop: 16 },
  meetTitle: { fontWeight: '800', fontSize: 16, color: colors.text },
  meetSub: { color: colors.text, opacity: 0.7, marginTop: 2 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 18 },
  plate: { borderWidth: 1.5, borderColor: colors.text, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginTop: 4 },
  plateText: { fontWeight: '700', fontSize: 12, color: colors.text },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, marginTop: 16 },
  square: { width: 12, height: 12, backgroundColor: colors.text, borderRadius: 2 },
});
