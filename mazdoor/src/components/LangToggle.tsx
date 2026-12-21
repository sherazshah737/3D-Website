import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Lang, useT } from '../i18n';
import { colors } from '../theme';

/** EN / Urdu switch. */
export default function LangToggle({ light }: { light?: boolean }) {
  const { lang, setLang } = useT();
  const opts: { id: Lang; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'ur', label: 'Roman Urdu' },
  ];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: light ? 'rgba(255,255,255,0.6)' : '#fff', borderRadius: 999, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', alignSelf: 'flex-start' }}>
      {opts.map((o) => (
        <Pressable key={o.id} onPress={() => setLang(o.id)} style={{ paddingVertical: 7, paddingHorizontal: 14, backgroundColor: lang === o.id ? colors.dark : 'transparent' }}>
          <Text style={{ fontWeight: '700', color: lang === o.id ? '#fff' : colors.text }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
