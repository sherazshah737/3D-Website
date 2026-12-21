export type SkillId =
  | 'labour'
  | 'mason'
  | 'electrician'
  | 'plumber'
  | 'painter'
  | 'carpenter'
  | 'welder'
  | 'tile'
  | 'steel';

export const SKILLS: { id: SkillId; label: string; urdu: string; icon: string }[] = [
  { id: 'labour', label: 'Labour', urdu: 'مزدور', icon: '👷' },
  { id: 'mason', label: 'Mistri', urdu: 'مستری', icon: '🧱' },
  { id: 'electrician', label: 'Electrician', urdu: 'بجلی والا', icon: '⚡' },
  { id: 'plumber', label: 'Plumber', urdu: 'پلمبر', icon: '🚰' },
  { id: 'painter', label: 'Painter', urdu: 'رنگ ساز', icon: '🎨' },
  { id: 'carpenter', label: 'Carpenter', urdu: 'ترکھان', icon: '🪚' },
  { id: 'welder', label: 'Welder', urdu: 'ویلڈر', icon: '🔥' },
  { id: 'tile', label: 'Tile Fixer', urdu: 'ٹائل والا', icon: '🔲' },
  { id: 'steel', label: 'Steel Fixer', urdu: 'سریا والا', icon: '🏗️' },
];

export const skillById = (id: SkillId) => SKILLS.find((s) => s.id === id) ?? SKILLS[0];

export const RADIUS_OPTIONS = [2, 5, 10, 25, 50]; // km
