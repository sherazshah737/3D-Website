/**
 * Light, calm look: off-white cream background, white rounded cards,
 * black primary buttons, soft green and soft yellow accents.
 */
export const colors = {
  bg: '#F6F6F1', // cream off-white page background
  card: '#FFFFFF',
  soft: '#F1F1EC', // light grey tiles, inputs, secondary buttons
  border: '#ECECE5',
  text: '#111111',
  dark: '#111111', // primary buttons
  muted: '#6F6F6A',
  faint: '#A3A39C',

  primary: '#2FA05A', // green accent (dots, active, map pins)
  primaryDark: '#1F7A43',
  greenSoft: '#E4EFDD', // selected rows, active tab pill
  greenBorder: '#7CC48F',
  yellow: '#F6E1A0', // highlighted tile / meeting point card
  yellowSoft: '#FBF2D3',

  green: '#2FA05A',
  red: '#E5484D',
  whatsapp: '#25D366',
};

export const radius = { sm: 10, md: 14, lg: 22, xl: 28, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};

export const type = {
  title: { fontSize: 30, fontWeight: '800' as const, color: colors.text, letterSpacing: -0.8 },
  h2: { fontSize: 20, fontWeight: '800' as const, color: colors.text, letterSpacing: -0.3 },
  body: { fontSize: 15, color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
};
