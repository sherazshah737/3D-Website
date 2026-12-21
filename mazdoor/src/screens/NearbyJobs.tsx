import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, ChipRow, Pill } from '../components/ui';
import { callNumber, openDirections, whatsapp } from '../components/contact';
import { LatLng, distanceKm, formatKm } from '../data/geo';
import { RADIUS_OPTIONS, SKILLS, SkillId, skillById, skillName } from '../data/skills';
import { jobText } from '../data/jobText';
import { STRINGS, useT } from '../i18n';
import { Job, Profile, Worker, getJobs, getWorkers, toggleAcceptJob } from '../data/store';
import { useFocusData } from '../hooks/useFocusData';
import { colors } from '../theme';
import { styles as fw } from './FindWorkers';

type Row = Job & { distance: number };

function timeAgo(ts: number, t: (typeof STRINGS)['en']) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return t.justNow;
  if (m < 60) return t.minAgo(m);
  const h = Math.round(m / 60);
  return h < 24 ? t.hoursAgo(h) : t.daysAgo(Math.round(h / 24));
}

/** Worker: jobs posted near the worker. */
export default function NearbyJobs({ coords, place, profile }: { coords: LatLng; place: string; profile: Profile }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [me, setMe] = useState<Worker | null>(null);
  const [skill, setSkill] = useState<SkillId | 'all'>('all');
  const [radiusKm, setRadiusKm] = useState(10);
  const [refreshing, setRefreshing] = useState(false);
  const { t, lang } = useT();

  const load = useCallback(async () => {
    setJobs(await getJobs());
    setMe((await getWorkers()).find((w) => w.id === profile.workerId) ?? null);
  }, [profile.workerId]);
  useFocusData(load);

  const rows: Row[] = useMemo(
    () =>
      jobs
        .map((j) => ({ ...j, distance: distanceKm(coords, j.location) }))
        .filter((j) => j.distance <= radiusKm)
        .filter((j) => skill === 'all' || j.skill === skill)
        .sort((a, b) => a.distance - b.distance),
    [jobs, coords, radiusKm, skill],
  );

  const workerId = profile.workerId ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={fw.topRow}>
        <Text style={fw.brand}>Mazdoor</Text>
        <Pill icon="navigation" label={`${place || t.location}  ⌄`} />
      </View>
      <View style={[fw.header, { paddingTop: 14 }]}>
        <Text style={fw.h1}>{t.nearbyJobs}</Text>
        {me && !me.available && (
          <Text style={{ color: colors.red, fontWeight: '700', marginTop: 4 }}>
            {t.youAreBusy}
          </Text>
        )}
      </View>

      <ChipRow>
        <Chip label={t.all} active={skill === 'all'} onPress={() => setSkill('all')} />
        {SKILLS.map((s) => (
          <Chip key={s.id} label={`${s.icon} ${skillName(s.id, lang)}`} active={skill === s.id} onPress={() => setSkill(s.id)} />
        ))}
      </ChipRow>

      <View style={fw.filterRow}>
        <Text style={fw.filterLabel}>{t.distance}</Text>
        {RADIUS_OPTIONS.map((r) => (
          <Pressable key={r} onPress={() => setRadiusKm(r)} style={[fw.radius, radiusKm === r && fw.radiusActive]}>
            <Text style={[fw.radiusText, radiusKm === r && { color: '#fff' }]}>{r} km</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={rows}
        keyExtractor={(j) => j.id}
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
        ListHeaderComponent={<Text style={{ color: colors.muted }}>{t.jobsWithin(rows.length, radiusKm)}</Text>}
        ListEmptyComponent={<Text style={fw.empty}>{t.noJobs}</Text>}
        renderItem={({ item: j }) => {
          const accepted = j.acceptedBy?.includes(workerId);
          const text = jobText(j, lang);
          return (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={[fw.name, { flex: 1 }]}>
                  {skillById(j.skill).icon} {text.title}
                </Text>
                <Text style={fw.rate}>Rs {j.budgetPerDay.toLocaleString()}</Text>
              </View>
              {!!text.description && <Text style={[fw.meta, { marginTop: 4 }]}>{text.description}</Text>}
              <Text style={[fw.meta, { marginTop: 6 }]}>
                📍 {formatKm(j.distance)} · 👥 {t.people(j.workersNeeded)} · 🕒 {timeAgo(j.createdAt, t)}
              </Text>
              <Text style={fw.meta}>👤 {j.customerName}{j.isMine ? t.you : ''}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Button
                  title={accepted ? t.accepted : t.accept}
                  variant={accepted ? 'green' : 'primary'}
                  style={{ flex: 1.4, paddingVertical: 10 }}
                  onPress={async () => {
                    await toggleAcceptJob(j.id, workerId);
                    load();
                  }}
                />
                <Button title="" icon="phone" variant="soft" style={styles.icon} onPress={() => callNumber(j.phone)} />
                <Button
                  title=""
                  icon="message-circle"
                  variant="soft"
                  style={styles.icon}
                  onPress={() => whatsapp(j.phone, t.waToCustomer(text.title, profile.name))}
                />
                <Button title="" icon="navigation" variant="soft" style={styles.icon} onPress={() => openDirections(j.location.latitude, j.location.longitude)} />
              </View>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { paddingVertical: 10, paddingHorizontal: 14 },
});
