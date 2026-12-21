import type { Lang } from '../i18n';
import type { Job } from './store';

/** English versions of the demo job texts (demo jobs are stored in Roman Urdu). */
const EN: Record<string, { title: string; description: string }> = {
  'Ghar ki chhat dalni hai': { title: 'Roof slab for a house', description: 'Slab (lenter) work, about 2 days.' },
  'Deewar banwani hai': { title: 'Build a wall', description: '10 ft boundary wall, bricks and cement on site.' },
  'Wiring ka kaam': { title: 'Electrical wiring', description: 'Complete wiring of a new house, 5 rooms.' },
  'Bathroom fitting': { title: 'Bathroom fitting', description: 'Pipes and fittings for 2 bathrooms.' },
  'Ghar paint karwana': { title: 'Paint the house', description: 'Interior paint, 4 rooms and a lounge.' },
  'Darwaze aur almari': { title: 'Doors and cupboards', description: '3 doors and kitchen cabinets.' },
  'Gate weld karna': { title: 'Weld a gate', description: 'Main gate and grill work.' },
  'Farsh par tile': { title: 'Floor tiling', description: '1200 sq ft of porcelain tiles to lay.' },
  'Sariya bandhna': { title: 'Tie steel bars', description: 'Rebar mesh for a roof slab.' },
  'Malba uthana': { title: 'Remove debris', description: 'Load construction debris into a truck.' },
};

/** Job title/description in the chosen language. Jobs people type themselves are shown as written. */
export function jobText(job: Job, lang: Lang) {
  const en = !job.isMine && lang === 'en' ? EN[job.title] : undefined;
  return en ?? { title: job.title, description: job.description };
}
