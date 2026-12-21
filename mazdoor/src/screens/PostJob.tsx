import React, { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, Field } from '../components/ui';
import { LatLng } from '../data/geo';
import { SKILLS, SkillId, skillById } from '../data/skills';
import { Job, Profile, Worker, addJob, deleteJob, getJobs, getWorkers } from '../data/store';
import { useFocusData } from '../hooks/useFocusData';
import { callNumber } from '../components/contact';
import { colors } from '../theme';

/** Customer: post a job and see which workers accepted it. */
export default function PostJob({ coords, profile }: { coords: LatLng; profile: Profile }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [skill, setSkill] = useState<SkillId>('labour');
  const [count, setCount] = useState('1');
  const [budget, setBudget] = useState('2000');
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);

  const load = useCallback(async () => {
    setMyJobs((await getJobs()).filter((j) => j.isMine));
    setWorkers(await getWorkers());
  }, []);
  useFocusData(load);

  const submit = async () => {
    if (!title.trim()) return Alert.alert('Kaam ka naam likhein');
    await addJob({
      title: title.trim(),
      description: desc.trim(),
      skill,
      workersNeeded: Math.max(1, Number(count) || 1),
      budgetPerDay: Number(budget) || 0,
      customerName: profile.name,
      phone: profile.phone,
      location: coords,
      isMine: true,
    });
    setTitle('');
    setDesc('');
    Alert.alert('Kaam post ho gaya ✅', 'Qareeb ke mazdooron ko yeh kaam nazar aayega.');
    load();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.h1}>Kaam post karein</Text>
        <Text style={styles.sub}>Aap ki mojooda location par kaam post hoga.</Text>
        <Field label="Kaam kya hai?" value={title} onChangeText={setTitle} placeholder="Misal: Deewar banwani hai" />
        <Field label="Tafseel" value={desc} onChangeText={setDesc} placeholder="Kitne din, kya saman maujood hai..." multiline />
        <Text style={styles.label}>Kis qism ka mazdoor?</Text>
        <View style={styles.wrap}>
          {SKILLS.map((s) => (
            <Chip key={s.id} label={`${s.icon} ${s.label}`} active={skill === s.id} onPress={() => setSkill(s.id)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Kitne bande" value={count} onChangeText={setCount} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Rs / din (fi banda)" value={budget} onChangeText={setBudget} keyboardType="number-pad" />
          </View>
        </View>
        <Button title="Post karein" onPress={submit} />

        <Text style={[styles.h1, { fontSize: 22, marginTop: 28 }]}>Mere kaam</Text>
        {myJobs.length === 0 && <Text style={styles.sub}>Abhi koi kaam post nahi kiya.</Text>}
        {myJobs.map((j) => {
          const accepted = workers.filter((w) => j.acceptedBy?.includes(w.id));
          return (
            <Card key={j.id} style={{ marginBottom: 10 }}>
              <Text style={styles.jobTitle}>
                {skillById(j.skill).icon} {j.title}
              </Text>
              <Text style={styles.sub}>
                {j.workersNeeded} bande · Rs {j.budgetPerDay.toLocaleString()}/din
              </Text>
              <Text style={[styles.label, { marginTop: 8 }]}>
                Haan karne wale mazdoor: {accepted.length}
              </Text>
              {accepted.map((w) => (
                <View key={w.id} style={styles.acceptRow}>
                  <Text style={{ flex: 1, color: colors.text }}>
                    {w.name} · Rs {w.dailyRate}
                  </Text>
                  <Button title="📞" variant="green" onPress={() => callNumber(w.phone)} style={{ paddingVertical: 6 }} />
                </View>
              ))}
              <Button
                title="Hata dein"
                variant="outline"
                style={{ marginTop: 10, paddingVertical: 8 }}
                onPress={() =>
                  Alert.alert('Kaam hatana hai?', j.title, [
                    { text: 'Nahi' },
                    { text: 'Haan', style: 'destructive', onPress: async () => { await deleteJob(j.id); load(); } },
                  ])
                }
              />
            </Card>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '900', color: colors.text },
  sub: { color: colors.muted, marginBottom: 14, marginTop: 2 },
  label: { fontWeight: '700', color: colors.text, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  jobTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  acceptRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
});
