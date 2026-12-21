import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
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
        <Text style={styles.logo}>👷 Mazdoor</Text>
        <ActivityIndicator color={colors.dark} style={{ marginTop: 16 }} />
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
  const tabs: { id: Tab; label: string; icon: string }[] = isWorker
    ? [
        { id: 'home', label: t.tabJobs, icon: '🔨' },
        { id: 'profile', label: t.tabProfile, icon: '👤' },
      ]
    : [
        { id: 'home', label: t.tabWorkers, icon: '🔍' },
        { id: 'post', label: t.tabPost, icon: '➕' },
        { id: 'profile', label: t.tabProfile, icon: '👤' },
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
            <Text style={{ fontSize: 22, opacity: tab === t.id ? 1 : 0.5 }}>{t.icon}</Text>
            <Text style={[styles.tabLabel, tab === t.id && { color: colors.primaryDark }]}>{t.label}</Text>
          </Pressable>
        ))}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 40, fontWeight: '900', color: colors.dark },
  banner: { backgroundColor: '#FEF3C7', padding: 10 },
  bannerText: { color: colors.primaryDark, fontWeight: '600', textAlign: 'center', fontSize: 12 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 6 },
  tabLabel: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 2 },
});
