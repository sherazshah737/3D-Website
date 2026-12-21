import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, Field } from '../components/ui';
import WorkVideo from '../components/WorkVideo';
import { deleteWorkVideo, pickWorkVideo } from '../data/video';
import { LatLng } from '../data/geo';
import { skillById } from '../data/skills';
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
      <Text style={styles.h1}>Profile</Text>
      <Card>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.meta}>📱 {profile.phone}</Text>
        <Text style={styles.meta}>{profile.role === 'worker' ? '🔨 Mazdoor account' : '🏠 Customer account'}</Text>
        <Text style={styles.meta}>📍 {place}</Text>
      </Card>

      {me && (
        <Card>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{me.available ? '🟢 Online / Available' : '🔴 Offline / Busy'}</Text>
              <Text style={styles.meta}>Online hon ge to qareeb log aap ko dhoond sakein ge.</Text>
            </View>
            <Switch value={me.available} onValueChange={(v) => save({ available: v })} trackColor={{ true: colors.green }} />
          </View>
          <Text style={[styles.meta, { marginVertical: 12 }]}>
            Skill: {skillById(me.skill).icon} {skillById(me.skill).label} · Tajurba {me.experienceYears} saal
          </Text>
          <Field label="Dihari (Rs per day)" value={rate} onChangeText={setRate} keyboardType="number-pad" />
          <Button title="Rate save karein" variant="dark" onPress={() => save({ dailyRate: Number(rate) || me.dailyRate }).then(() => Alert.alert('Save ho gaya ✅'))} />
          <Button
            title="📍 Location update karein"
            variant="outline"
            style={{ marginTop: 10 }}
            onPress={async () => {
              onRefreshLocation();
              await save({ location: coords });
              Alert.alert('Location update ho gayi', place);
            }}
          />
        </Card>
      )}

      {me && (
        <Card>
          <Text style={styles.name}>🎥 Kaam karte hue video</Text>
          <Text style={[styles.meta, { marginBottom: 12 }]}>
            Customer aap ki video dekh kar zyada bharosa karte hain. 1 minute tak ki video lagayein.
          </Text>
          <WorkVideo source={me.video} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Button
              title="🎥 Record"
              variant="dark"
              style={{ flex: 1 }}
              onPress={async () => {
                const v = await pickWorkVideo('camera');
                if (v) { await deleteWorkVideo(me.video); await save({ video: v }); }
              }}
            />
            <Button
              title="📁 Gallery se"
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
              title="Video hata dein"
              variant="outline"
              style={{ marginTop: 10, paddingVertical: 8, borderColor: colors.red }}
              onPress={() =>
                Alert.alert('Video hatani hai?', '', [
                  { text: 'Nahi' },
                  { text: 'Haan', style: 'destructive', onPress: async () => { await deleteWorkVideo(me.video); await save({ video: undefined }); } },
                ])
              }
            />
          )}
        </Card>
      )}

      <Card>
        <Text style={styles.name}>Demo ke baare mein</Text>
        <Text style={styles.meta}>
          Yeh test version hai: data aap ke phone par save hota hai aur aap ki location ke qareeb demo mazdoor aur kaam dikhaye jate hain.
          Dono taraf test karne ke liye: mazdoor ban kar video lagayein, phir logout kar ke customer banein — aap ko apni profile video ke sath list mein nazar aayegi.
        </Text>
      </Card>

      <Button
        title="Logout / Role badlein"
        variant="outline"
        onPress={() =>
          Alert.alert('Logout?', '', [
            { text: 'Nahi' },
            { text: 'Haan', style: 'destructive', onPress: async () => { await clearProfile(); onLogout(); } },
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
