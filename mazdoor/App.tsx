import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Profile, ensureSeeded, getProfile, getWorkers, upsertWorker } from './src/data/store';
import { useLocation } from './src/hooks/useLocation';
import FindWorkers from './src/screens/FindWorkers';
import NearbyJobs from './src/screens/NearbyJobs';
import Onboarding from './src/screens/Onboarding';
import PostJob from './src/screens/PostJob';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';
import { LangProvider, useT } from './src/i18n';

type Tab = 'home' | 'post' | 'profile';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <LangProvider>
        <Root />
      </LangProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const loc = useLocation();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [seeded, setSeeded] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const { t } = useT();

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  // Seed demo data around the user, and keep a worker's own pin at their current location.
  useEffect(() => {
    if (!loc.coords) return;
    (async () => {
      await ensureSeeded(loc.coords!);
      if (profile?.role === 'worker' && profile.workerId) {
        const me = (await getWorkers()).find((w) => w.id === profile.workerId);
        if (me) await upsertWorker({ ...me, location: loc.coords! });
      }
      setSeeded(true);
    })();
  }, [loc.coords, profile]);

  if (profile === undefined || !loc.coords || !seeded) {
    return (
      <View style={styles.splash}>
        <Text style={styles.logo}>Mazdoor</Text>
        <ActivityIndicator color={colors.green} style={{ marginTop: 16 }} />
        <Text style={{ marginTop: 8, color: colors.dark }}>{t.locating}</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <Onboarding
        coords={loc.coords}
        onDone={(p) => {
          setTab('home');
          setProfile(p);
        }}
      />
    );
  }

  const isWorker = profile.role === 'worker';
  const tabs: { id: Tab; label: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = isWorker
    ? [
        { id: 'home', label: t.tabJobs, icon: 'briefcase' },
        { id: 'profile', label: t.tabProfile, icon: 'user' },
      ]
    : [
        { id: 'home', label: t.tabWorkers, icon: 'home' },
        { id: 'post', label: t.tabPost, icon: 'plus-square' },
        { id: 'profile', label: t.tabProfile, icon: 'user' },
      ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      {loc.denied && (
        <Pressable onPress={loc.refresh} style={styles.banner}>
          <Text style={styles.bannerText}>{t.locationDenied}</Text>
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        {tab === 'home' &&
          (isWorker ? (
            <NearbyJobs coords={loc.coords} place={loc.place} profile={profile} />
          ) : (
            <FindWorkers coords={loc.coords} place={loc.place} />
          ))}
        {tab === 'post' && <PostJob coords={loc.coords} profile={profile} />}
        {tab === 'profile' && (
          <ProfileScreen
            profile={profile}
            coords={loc.coords}
            place={loc.place}
            onRefreshLocation={loc.refresh}
            onLogout={() => setProfile(null)}
          />
        )}
      </View>
      <SafeAreaView edges={['bottom']} style={styles.tabBar}>
        {tabs.map((t) => (
          <Pressable key={t.id} style={styles.tab} onPress={() => setTab(t.id)}>
            <View style={[styles.tabInner, tab === t.id && styles.tabActive]}>
              <Feather name={t.icon} size={21} color={tab === t.id ? colors.primaryDark : colors.muted} />
              <Text style={[styles.tabLabel, tab === t.id && { color: colors.primaryDark }]}>{t.label}</Text>
            </View>
          </Pressable>
        ))}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 44, fontWeight: '800', color: colors.text, letterSpacing: -1.5 },
  banner: { backgroundColor: colors.yellowSoft, padding: 10 },
  bannerText: { color: colors.text, fontWeight: '600', textAlign: 'center', fontSize: 12 },
  tabBar: { flexDirection: 'row', backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 8 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 4 },
  tabInner: { alignItems: 'center', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 16 },
  tabActive: { backgroundColor: colors.greenSoft },
  tabLabel: { fontSize: 11, fontWeight: '700', color: colors.muted, marginTop: 3 },
});
