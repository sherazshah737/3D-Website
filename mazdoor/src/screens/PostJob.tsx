import React, { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, Field } from '../components/ui';
import { LatLng } from '../data/geo';
import { SKILLS, SkillId, skillById, skillName } from '../data/skills';
import { jobText } from '../data/jobText';
import { useT } from '../i18n';
import { Icon } from '../components/Icon';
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
  const { t, lang } = useT();

  const load = useCallback(async () => {
    setMyJobs((await getJobs()).filter((j) => j.isMine));
    setWorkers(await getWorkers());
  }, []);
  useFocusData(load);

  const submit = async () => {
    if (!title.trim()) return Alert.alert(t.errJobTitle);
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
    Alert.alert(t.posted, t.postedSub);
    load();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.h1}>{t.postJob}</Text>
        <Text style={styles.sub}>{t.postJobSub}</Text>
        <Field label={t.jobWhat} value={title} onChangeText={setTitle} placeholder={t.jobWhatPh} />
        <Field label={t.jobDetails} value={desc} onChangeText={setDesc} placeholder={t.jobDetailsPh} multiline />
        <Text style={styles.label}>{t.jobSkill}</Text>
        <View style={styles.wrap}>
          {SKILLS.map((s) => (
            <Chip key={s.id} icon={s.icon} label={skillName(s.id, lang)} active={skill === s.id} onPress={() => setSkill(s.id)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label={t.howMany} value={count} onChangeText={setCount} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={t.ratePerPerson} value={budget} onChangeText={setBudget} keyboardType="number-pad" />
          </View>
        </View>
        <Button title={t.post} onPress={submit} />

        <Text style={[styles.h1, { fontSize: 22, marginTop: 28 }]}>{t.myJobs}</Text>
        {myJobs.length === 0 && <Text style={styles.sub}>{t.noMyJobs}</Text>}
        {myJobs.map((j) => {
          const accepted = workers.filter((w) => j.acceptedBy?.includes(w.id));
          return (
            <Card key={j.id} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.jobIcon}>
                  <Icon name={skillById(j.skill).icon} size={20} strokeWidth={1.8} />
                </View>
                <Text style={[styles.jobTitle, { flex: 1 }]}>{jobText(j, lang).title}</Text>
              </View>
              <Text style={styles.sub}>
                {t.people(j.workersNeeded)} · Rs {j.budgetPerDay.toLocaleString()}{t.perDay}
              </Text>
              <Text style={[styles.label, { marginTop: 8 }]}>
                {t.acceptedCount(accepted.length)}
              </Text>
              {accepted.map((w) => (
                <View key={w.id} style={styles.acceptRow}>
                  <Text style={{ flex: 1, color: colors.text }}>
                    {w.name} · Rs {w.dailyRate}
                  </Text>
                  <Button title="" icon="phone" variant="soft" onPress={() => callNumber(w.phone)} style={{ paddingVertical: 6 }} />
                </View>
              ))}
              <Button
                title={t.remove}
                variant="outline"
                style={{ marginTop: 10, paddingVertical: 8 }}
                onPress={() =>
                  Alert.alert(t.removeJobQ, j.title, [
                    { text: t.no },
                    { text: t.yes, style: 'destructive', onPress: async () => { await deleteJob(j.id); load(); } },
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
  jobIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  acceptRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
});
