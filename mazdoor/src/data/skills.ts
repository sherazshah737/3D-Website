import type { IconName } from '../components/Icon';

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

export const SKILLS: { id: SkillId; label: string; roman: string; urdu: string; icon: IconName }[] = [
  { id: 'labour', label: 'Labourer', roman: 'Mazdoor', urdu: 'مزدور', icon: 'hard-hat' },
  { id: 'mason', label: 'Mason', roman: 'Mistri', urdu: 'مستری', icon: 'brick-wall' },
  { id: 'electrician', label: 'Electrician', roman: 'Bijli wala', urdu: 'بجلی والا', icon: 'zap' },
  { id: 'plumber', label: 'Plumber', roman: 'Plumber', urdu: 'پلمبر', icon: 'wrench' },
  { id: 'painter', label: 'Painter', roman: 'Rang saaz', urdu: 'رنگ ساز', icon: 'paint-roller' },
  { id: 'carpenter', label: 'Carpenter', roman: 'Tarkhan', urdu: 'ترکھان', icon: 'hammer' },
  { id: 'welder', label: 'Welder', roman: 'Welder', urdu: 'ویلڈر', icon: 'flame' },
  { id: 'tile', label: 'Tile Fixer', roman: 'Tile wala', urdu: 'ٹائل والا', icon: 'grid-3x3' },
  { id: 'steel', label: 'Steel Fixer', roman: 'Sariya wala', urdu: 'سریا والا', icon: 'construction' },
];

export const skillById = (id: SkillId) => SKILLS.find((s) => s.id === id) ?? SKILLS[0];

/** Skill name in the chosen language ('en' or 'ur' = Roman Urdu). */
export const skillName = (id: SkillId, lang: 'en' | 'ur') => {
  const s = skillById(id);
  return lang === 'en' ? s.label : s.roman;
};

export const RADIUS_OPTIONS = [2, 5, 10, 25, 50]; // km
