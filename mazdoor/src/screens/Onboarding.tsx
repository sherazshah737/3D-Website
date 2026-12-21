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
import { Feather } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';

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
        {/* soft background shapes */}
        <View style={[styles.blob, { backgroundColor: colors.greenSoft, top: -80, right: -90, width: 280, height: 280 }]} />
        <View style={[styles.blob, { backgroundColor: colors.yellowSoft, bottom: 120, left: -140, width: 320, height: 320 }]} />

        <View style={{ paddingHorizontal: 24, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.brand}>Mazdoor</Text>
          <LangToggle />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
          <Text style={styles.heroTitle}>{t.heroTitle}</Text>
          <Text style={styles.tag}>{t.appTagline}</Text>
          <View style={styles.safety}>
            <Feather name="shield" size={20} color={colors.text} />
            <Text style={styles.safetyText}>{t.heroBadge}</Text>
          </View>
        </View>
        <View style={{ padding: 24, gap: 12 }}>
          <RoleCard emoji="🏠" tint={colors.yellow} title={t.roleCustomer} sub={t.roleCustomerSub} onPress={() => setRole('customer')} />
          <RoleCard emoji="🔨" tint={colors.greenSoft} title={t.roleWorker} sub={t.roleWorkerSub} onPress={() => setRole('worker')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => setRole(null)}>
            <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 12 }}>{t.back}</Text>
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

function RoleCard({ emoji, tint, title, sub, onPress }: { emoji: string; tint: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.roleCard, pressed && { opacity: 0.85 }]}>
      <View style={{ width: 54, height: 54, borderRadius: 16, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleSub}>{sub}</Text>
      </View>
      <Feather name="arrow-up-right" size={20} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 999 },
  brand: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -1 },
  heroTitle: { fontSize: 46, lineHeight: 50, fontWeight: '800', color: colors.text, letterSpacing: -1.8 },
  tag: { fontSize: 18, color: colors.muted, marginTop: 14 },
  safety: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, alignSelf: 'flex-start', borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 18, marginTop: 22, ...shadow },
  safetyText: { fontSize: 15, fontWeight: '600', color: colors.text },
  roleCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    ...shadow,
  },
  roleTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  roleSub: { color: colors.muted, marginTop: 2 },
  h1: { fontSize: 30, fontWeight: '800', color: colors.text, marginBottom: 18, letterSpacing: -0.8 },
  label: { fontWeight: '700', color: colors.text, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
});
