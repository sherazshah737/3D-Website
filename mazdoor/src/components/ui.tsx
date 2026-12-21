import { Icon, IconName } from './Icon';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, radius, shadow } from '../theme';

export function Button({
  title,
  onPress,
  variant = 'primary',
  style,
  disabled,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'dark' | 'outline' | 'green' | 'whatsapp' | 'soft' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
  icon?: IconName;
}) {
  const bg = {
    primary: colors.dark,
    dark: colors.dark,
    outline: 'transparent',
    green: colors.green,
    whatsapp: colors.whatsapp,
    soft: colors.soft,
    danger: 'transparent',
  }[variant];
  const fg = variant === 'outline' || variant === 'soft' ? colors.text : variant === 'danger' ? colors.red : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={18} color={fg} />}
      {!!title && <Text style={[styles.btnText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      {icon && <Icon name={icon} size={15} color={active ? '#fff' : colors.text} />}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 2 }}>
      {children}
    </ScrollView>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.faint}
        style={[styles.input, props.multiline && { height: 96, textAlignVertical: 'top' }]}
        {...props}
      />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Small rounded label, e.g. location with a chevron, or a green dot + "3 min away". */
export function Pill({ icon, label, onPress, dot, chevron }: { icon?: IconName; label: string; onPress?: () => void; dot?: boolean; chevron?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.pill}>
      {dot && <View style={styles.dot} />}
      {icon && <Icon name={icon} size={14} color={colors.text} />}
      <Text style={styles.pillText} numberOfLines={1}>
        {label}
      </Text>
      {chevron && <Icon name="chevron-down" size={14} color={colors.text} />}
    </Pressable>
  );
}

/** Small coloured status dot. */
export function Dot({ color = colors.green, size = 8 }: { color?: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

/** One line of small grey text with a leading icon. */
export function IconText({ icon, children, color = colors.muted }: { icon: IconName; children: React.ReactNode; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Icon name={icon} size={14} color={color} />
      <Text style={{ color, fontSize: 13 }}>{children}</Text>
    </View>
  );
}

/** Round initials avatar with a soft colour picked from the name. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const palette = ['#E4EFDD', '#FBF2D3', '#E6ECF7', '#F7E6E6', '#EFE7F6'];
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const bg = palette[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontWeight: '800', fontSize: size * 0.36, color: colors.text }}>{initials}</Text>
    </View>
  );
}

export function SectionHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
      <Text style={{ fontSize: 19, fontWeight: '800', color: colors.text, letterSpacing: -0.3 }}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  btnText: { fontWeight: '700', fontSize: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  label: { fontWeight: '700', color: colors.text, marginBottom: 7 },
  input: {
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    ...shadow,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 200,
  },
  pillText: { fontWeight: '600', color: colors.text, fontSize: 13 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
});
