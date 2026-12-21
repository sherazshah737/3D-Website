import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Field } from '../components/ui';
import { LatLng } from '../data/geo';
import { SKILLS, SkillId, skillName } from '../data/skills';
import LangToggle from '../components/LangToggle';
import { useT } from '../i18n';
import { cleanPhoneInput, isValidPkMobile } from '../data/phone';
import { Profile, Role, saveProfile, uid, upsertWorker } from '../data/store';
import { colors, radius } from '../theme';

export default function Onboarding({ coords, onDone }: { coords: LatLng | null; onDone: (p: Profile) => void }) {
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [skill, setSkill] = useState<SkillId>('labour');
  const [rate, setRate] = useState('2000');
  const [exp, setExp] = useState('2');
  const { t, lang } = useT();

  const submit = async () => {
    if (!name.trim()) return Alert.alert(t.errName);
    if (!isValidPkMobile(phone)) return Alert.alert(t.errPhone);
    const profile: Profile = { role: role!, name: name.trim(), phone };
    if (role === 'worker') {
      if (!coords) return Alert.alert(t.errLocation);
      const id = uid();
      await upsertWorker({
        id,
        name: profile.name,
        phone: profile.phone,
        skill,
        dailyRate: Number(rate) || 0,
        experienceYears: Number(exp) || 0,
        rating: 5,
        jobsDone: 0,
        available: true,
        location: coords,
        isMe: true,
      });
      profile.workerId = id;
    }
    await saveProfile(profile);
    onDone(profile);
  };

  if (!role) {
    return (
      <SafeAreaView style={styles.hero}>
        <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
          <LangToggle light />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <Text style={styles.logo}>👷 Mazdoor</Text>
          <Text style={styles.urdu}>مزدور</Text>
          <Text style={styles.tag}>{t.appTagline}</Text>
        </View>
        <View style={{ padding: 24, gap: 14 }}>
          <RoleCard
            emoji="🏠"
            title={t.roleCustomer}
            sub={t.roleCustomerSub}
            onPress={() => setRole('customer')}
          />
          <RoleCard emoji="🔨" title={t.roleWorker} sub={t.roleWorkerSub} onPress={() => setRole('worker')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => setRole(null)}>
            <Text style={{ color: colors.primaryDark, fontWeight: '700', marginBottom: 12 }}>{t.back}</Text>
          </Pressable>
          <Text style={styles.h1}>{role === 'worker' ? t.createWorkerProfile : t.yourDetails}</Text>
          <Field label={t.name} value={name} onChangeText={setName} placeholder="Muhammad Ali" />
          <Field
            label={t.mobile}
            value={phone}
            onChangeText={(v) => setPhone(cleanPhoneInput(v))}
            placeholder="03001234567"
            keyboardType="number-pad"
            maxLength={11}
          />
          {role === 'worker' && (
            <>
              <Text style={styles.label}>{t.yourSkill}</Text>
              <View style={styles.wrap}>
                {SKILLS.map((s) => (
                  <Chip key={s.id} label={`${s.icon} ${skillName(s.id, lang)}`} active={skill === s.id} onPress={() => setSkill(s.id)} />
                ))}
              </View>
              <Field label={t.dailyRate} value={rate} onChangeText={setRate} keyboardType="number-pad" />
              <Field label={t.experience} value={exp} onChangeText={setExp} keyboardType="number-pad" />
            </>
          )}
          <Button title={t.start} onPress={submit} style={{ marginTop: 8 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RoleCard({ emoji, title, sub, onPress }: { emoji: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.roleCard, pressed && { opacity: 0.85 }]}>
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleSub}>{sub}</Text>
      </View>
      <Text style={{ fontSize: 24, color: colors.muted }}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, backgroundColor: colors.primary },
  logo: { fontSize: 44, fontWeight: '900', color: colors.dark },
  urdu: { fontSize: 32, fontWeight: '700', color: colors.dark, marginTop: 4 },
  tag: { fontSize: 18, color: colors.dark, marginTop: 12, opacity: 0.85 },
  roleCard: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  roleTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  roleSub: { color: colors.muted, marginTop: 2 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 18 },
  label: { fontWeight: '700', color: colors.text, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
});
