import AsyncStorage from '@react-native-async-storage/async-storage';
import { LatLng, distanceKm, randomNear } from './geo';
import { SKILLS, SkillId } from './skills';

/**
 * Local data layer. Everything is kept on the phone (AsyncStorage) and demo
 * workers / jobs are generated around the user's real location, so the app
 * works end-to-end without a server. To go live with real users, replace the
 * functions in this file with calls to a backend (Firebase, Supabase, etc.).
 */

export type Role = 'customer' | 'worker';

export type Worker = {
  id: string;
  name: string;
  phone: string;
  skill: SkillId;
  dailyRate: number; // PKR per day
  experienceYears: number;
  rating: number;
  jobsDone: number;
  available: boolean;
  location: LatLng;
  /** Video of the worker doing their job (stored file name or https URL). */
  video?: string;
  isMe?: boolean;
};

export type Job = {
  id: string;
  title: string;
  description: string;
  skill: SkillId;
  workersNeeded: number;
  budgetPerDay: number;
  customerName: string;
  phone: string;
  location: LatLng;
  createdAt: number;
  isMine?: boolean;
  acceptedBy?: string[]; // worker ids
};

export type Profile = {
  role: Role;
  name: string;
  phone: string;
  workerId?: string; // when role === 'worker'
};

const K = {
  profile: 'mazdoor.profile.v1',
  workers: 'mazdoor.workers.v1',
  jobs: 'mazdoor.jobs.v1',
};

const FIRST = ['Muhammad', 'Ali', 'Ahmed', 'Bilal', 'Usman', 'Imran', 'Asif', 'Zahid', 'Tariq', 'Shahid', 'Kashif', 'Nadeem', 'Rashid', 'Sajid', 'Waseem', 'Hamza', 'Akram', 'Javed', 'Arshad', 'Naveed'];
const LAST = ['Khan', 'Hussain', 'Iqbal', 'Rafiq', 'Aslam', 'Butt', 'Shah', 'Abbas', 'Mehmood', 'Anwar', 'Akhtar', 'Gill', 'Malik', 'Sadiq'];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const fakePhone = () => '03' + String(Math.floor(100000000 + Math.random() * 899999999));

const BASE_RATE: Record<SkillId, number> = {
  labour: 1500,
  mason: 3000,
  electrician: 3000,
  plumber: 2800,
  painter: 2500,
  carpenter: 3000,
  welder: 3200,
  tile: 3000,
  steel: 2500,
};

function demoWorkers(center: LatLng): Worker[] {
  return Array.from({ length: 40 }, () => {
    const skill = pick(SKILLS).id;
    return {
      id: uid(),
      name: `${pick(FIRST)} ${pick(LAST)}`,
      phone: fakePhone(),
      skill,
      dailyRate: BASE_RATE[skill] + Math.round(Math.random() * 10) * 100,
      experienceYears: 1 + Math.floor(Math.random() * 20),
      rating: Math.round((3.6 + Math.random() * 1.4) * 10) / 10,
      jobsDone: Math.floor(Math.random() * 300),
      available: Math.random() > 0.25,
      location: randomNear(center, 20),
    };
  });
}

const JOB_TEMPLATES: { title: string; description: string; skill: SkillId }[] = [
  { title: 'Ghar ki chhat dalni hai', description: 'Lenter ka kaam, 2 din ka kaam hai.', skill: 'labour' },
  { title: 'Deewar banwani hai', description: '10 ft boundary wall, eent aur cement maujood hai.', skill: 'mason' },
  { title: 'Wiring ka kaam', description: 'Naye ghar ki complete wiring, 5 kamre.', skill: 'electrician' },
  { title: 'Bathroom fitting', description: '2 bathrooms ki pipe aur fitting.', skill: 'plumber' },
  { title: 'Ghar paint karwana', description: 'Andar ka paint, 4 kamre aur lounge.', skill: 'painter' },
  { title: 'Darwaze aur almari', description: '3 darwaze aur kitchen cabinets.', skill: 'carpenter' },
  { title: 'Gate weld karna', description: 'Main gate aur grill ka kaam.', skill: 'welder' },
  { title: 'Farsh par tile', description: '1200 sq ft porcelain tile lagani hai.', skill: 'tile' },
  { title: 'Sariya bandhna', description: 'Lenter ke liye sariya ka jaal.', skill: 'steel' },
  { title: 'Malba uthana', description: 'Construction ka malba truck mein dalna hai.', skill: 'labour' },
];

function demoJobs(center: LatLng): Job[] {
  return JOB_TEMPLATES.map((t, i) => ({
    id: uid(),
    ...t,
    workersNeeded: 1 + Math.floor(Math.random() * 4),
    budgetPerDay: BASE_RATE[t.skill] + Math.round(Math.random() * 8) * 100,
    customerName: `${pick(FIRST)} ${pick(LAST)}`,
    phone: fakePhone(),
    location: randomNear(center, 15),
    createdAt: Date.now() - i * 1000 * 60 * (20 + Math.random() * 120),
    acceptedBy: [],
  }));
}

async function read<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}
const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

/** Make sure demo data exists near the user (re-seeds if the user is in a different city). */
export async function ensureSeeded(center: LatLng) {
  const workers = await read<Worker[]>(K.workers, []);
  const demo = workers.filter((w) => !w.isMe);
  const nearest = Math.min(...demo.map((w) => distanceKm(center, w.location)), Infinity);
  if (demo.length === 0 || nearest > 30) {
    await write(K.workers, [...workers.filter((w) => w.isMe), ...demoWorkers(center)]);
    const jobs = await read<Job[]>(K.jobs, []);
    await write(K.jobs, [...jobs.filter((j) => j.isMine), ...demoJobs(center)]);
  }
}

export const getProfile = () => read<Profile | null>(K.profile, null);
export const saveProfile = (p: Profile) => write(K.profile, p);
export const clearProfile = () => AsyncStorage.removeItem(K.profile);

export const getWorkers = () => read<Worker[]>(K.workers, []);
export async function upsertWorker(w: Worker) {
  const list = await getWorkers();
  const i = list.findIndex((x) => x.id === w.id);
  if (i >= 0) list[i] = w;
  else list.unshift(w);
  await write(K.workers, list);
}

export const getJobs = () => read<Job[]>(K.jobs, []);
export async function addJob(job: Omit<Job, 'id' | 'createdAt' | 'acceptedBy'>) {
  const list = await getJobs();
  const full: Job = { ...job, id: uid(), createdAt: Date.now(), acceptedBy: [] };
  await write(K.jobs, [full, ...list]);
  return full;
}
export async function toggleAcceptJob(jobId: string, workerId: string) {
  const list = await getJobs();
  const job = list.find((j) => j.id === jobId);
  if (!job) return;
  const set = new Set(job.acceptedBy ?? []);
  if (set.has(workerId)) set.delete(workerId);
  else set.add(workerId);
  job.acceptedBy = [...set];
  await write(K.jobs, list);
}
export async function deleteJob(jobId: string) {
  await write(K.jobs, (await getJobs()).filter((j) => j.id !== jobId));
}

export { uid };
