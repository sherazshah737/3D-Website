import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, Dot, Field, IconText } from '../components/ui';
import { Icon } from '../components/Icon';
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Icon name="globe" size={18} />
          <Text style={styles.name}>{t.language}</Text>
        </View>
        <LangToggle />
      </Card>
      <Card>
        <Text style={styles.name}>{profile.name}</Text>
        <View style={{ marginTop: 6, gap: 5 }}>
          <IconText icon="smartphone">{profile.phone}</IconText>
        <IconText icon={profile.role === 'worker' ? 'hard-hat' : 'house'}>{profile.role === 'worker' ? t.workerAccount : t.customerAccount}</IconText>
        <IconText icon="map-pin">{place}</IconText>
        </View>
      </Card>

      {me && (
        <Card>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Dot color={me.available ? colors.green : colors.red} size={10} />
                <Text style={styles.name}>{me.available ? t.online : t.offline}</Text>
              </View>
              <Text style={styles.meta}>{t.onlineHint}</Text>
            </View>
            <Switch value={me.available} onValueChange={(v) => save({ available: v })} trackColor={{ true: colors.green }} />
          </View>
          <View style={{ marginVertical: 12 }}>
            <IconText icon={skillById(me.skill).icon}>{t.skillLine(skillName(me.skill, lang), me.experienceYears)}</IconText>
          </View>
          <Field label={t.dailyRate} value={rate} onChangeText={setRate} keyboardType="number-pad" />
          <Button title={t.saveRate} variant="dark" onPress={() => save({ dailyRate: Number(rate) || me.dailyRate }).then(() => Alert.alert(t.saved))} />
          <Button
            title={t.updateLocation}
            icon="map-pin"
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="video" size={18} />
            <Text style={styles.name}>{t.workVideo}</Text>
          </View>
          <Text style={[styles.meta, { marginBottom: 12 }]}>
            {t.workVideoHint}
          </Text>
          <WorkVideo source={me.video} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Button
              title={t.record}
              icon="camera"
              variant="dark"
              style={{ flex: 1 }}
              onPress={async () => {
                const v = await pickWorkVideo('camera');
                if (v) { await deleteWorkVideo(me.video); await save({ video: v }); }
              }}
            />
            <Button
              title={t.fromGallery}
              icon="image"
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
              icon="trash"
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
        icon="log-out"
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
