import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, Field } from '../components/ui';
import WorkVideo from '../components/WorkVideo';
import { deleteWorkVideo, pickWorkVideo } from '../data/video';
import { LatLng } from '../data/geo';
import { skillById, skillName } from '../data/skills';
import LangToggle from '../components/LangToggle';
import { useT } from '../i18n';
import { Profile, Worker, clearProfile, getWorkers, upsertWorker } from '../data/store';
import { useFocusData } from '../hooks/useFocusData';
import { colors } from '../theme';

export default function ProfileScreen({
  profile,
  coords,
  place,
  onLogout,
  onRefreshLocation,
}: {
  profile: Profile;
  coords: LatLng;
  place: string;
  onLogout: () => void;
  onRefreshLocation: () => void;
}) {
  const [me, setMe] = useState<Worker | null>(null);
  const [rate, setRate] = useState('');
  const { t, lang } = useT();

  const load = useCallback(async () => {
    const w = (await getWorkers()).find((x) => x.id === profile.workerId) ?? null;
    setMe(w);
    if (w) setRate(String(w.dailyRate));
  }, [profile.workerId]);
  useFocusData(load);

  const save = async (patch: Partial<Worker>) => {
    if (!me) return;
    const next = { ...me, ...patch };
    await upsertWorker(next);
    setMe(next);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <Text style={styles.h1}>{t.profile}</Text>
      <Card>
        <Text style={[styles.name, { marginBottom: 10 }]}>🌐 {t.language}</Text>
        <LangToggle />
      </Card>
      <Card>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.meta}>📱 {profile.phone}</Text>
        <Text style={styles.meta}>{profile.role === 'worker' ? t.workerAccount : t.customerAccount}</Text>
        <Text style={styles.meta}>📍 {place}</Text>
      </Card>

      {me && (
        <Card>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{me.available ? t.online : t.offline}</Text>
              <Text style={styles.meta}>{t.onlineHint}</Text>
            </View>
            <Switch value={me.available} onValueChange={(v) => save({ available: v })} trackColor={{ true: colors.green }} />
          </View>
          <Text style={[styles.meta, { marginVertical: 12 }]}>
            {skillById(me.skill).icon} {t.skillLine(skillName(me.skill, lang), me.experienceYears)}
          </Text>
          <Field label={t.dailyRate} value={rate} onChangeText={setRate} keyboardType="number-pad" />
          <Button title={t.saveRate} variant="dark" onPress={() => save({ dailyRate: Number(rate) || me.dailyRate }).then(() => Alert.alert(t.saved))} />
          <Button
            title={t.updateLocation}
            variant="outline"
            style={{ marginTop: 10 }}
            onPress={async () => {
              onRefreshLocation();
              await save({ location: coords });
              Alert.alert(t.locationUpdated, place);
            }}
          />
        </Card>
      )}

      {me && (
        <Card>
          <Text style={styles.name}>{t.workVideo}</Text>
          <Text style={[styles.meta, { marginBottom: 12 }]}>
            {t.workVideoHint}
          </Text>
          <WorkVideo source={me.video} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Button
              title={t.record}
              variant="dark"
              style={{ flex: 1 }}
              onPress={async () => {
                const v = await pickWorkVideo('camera');
                if (v) { await deleteWorkVideo(me.video); await save({ video: v }); }
              }}
            />
            <Button
              title={t.fromGallery}
              variant="outline"
              style={{ flex: 1 }}
              onPress={async () => {
                const v = await pickWorkVideo('library');
                if (v) { await deleteWorkVideo(me.video); await save({ video: v }); }
              }}
            />
          </View>
          {!!me.video && (
            <Button
              title={t.removeVideo}
              variant="outline"
              style={{ marginTop: 10, paddingVertical: 8, borderColor: colors.red }}
              onPress={() =>
                Alert.alert(t.removeVideoQ, '', [
                  { text: t.no },
                  { text: t.yes, style: 'destructive', onPress: async () => { await deleteWorkVideo(me.video); await save({ video: undefined }); } },
                ])
              }
            />
          )}
        </Card>
      )}

      <Card>
        <Text style={styles.name}>{t.aboutDemo}</Text>
        <Text style={styles.meta}>{t.aboutDemoText}</Text>
      </Card>

      <Button
        title={t.logout}
        variant="outline"
        onPress={() =>
          Alert.alert(t.logoutQ, '', [
            { text: t.no },
            { text: t.yes, style: 'destructive', onPress: async () => { await clearProfile(); onLogout(); } },
          ])
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '900', color: colors.text },
  name: { fontSize: 17, fontWeight: '800', color: colors.text },
  meta: { color: colors.muted, marginTop: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
