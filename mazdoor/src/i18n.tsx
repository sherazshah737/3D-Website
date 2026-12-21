import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

/** App languages: English and Roman Urdu. */
export type Lang = 'en' | 'ur';

const KEY = 'mazdoor.lang.v1';

const en = {
  // general
  appTagline: 'Find workers near you, or find work near you.',
  heroTitle: 'Skilled hands, close by.',
  heroBadge: 'Rated workers near you',
  back: '‹ Back',
  yes: 'Yes',
  no: 'No',
  locating: 'Finding your location...',
  locationDenied: 'Location permission not given — showing Lahore. Allow it in Settings.',
  locationDefault: 'Lahore (default)',
  yourLocation: 'Your location',
  location: 'Location...',
  language: 'Language',
  callFailed: 'Could not place the call',
  waFailed: 'Could not open WhatsApp',
  mapFailed: 'Could not open Maps',

  // tabs
  tabWorkers: 'Workers',
  tabPost: 'Post job',
  tabJobs: 'Jobs',
  tabProfile: 'Profile',

  // onboarding
  roleCustomer: 'I need workers',
  roleCustomerSub: 'Get work done at home / shop / plot',
  roleWorker: "I'm a worker",
  roleWorkerSub: 'I want work near me',
  createWorkerProfile: 'Create worker profile',
  yourDetails: 'Your details',
  name: 'Name',
  mobile: 'Mobile number',
  yourSkill: 'Your skill',
  dailyRate: 'Daily rate (Rs per day)',
  experience: 'Experience (years)',
  start: 'Get started',
  errName: 'Please enter your name',
  errPhone: 'Enter an 11-digit mobile number starting with 03 (03XXXXXXXXX)',
  errLocation: 'Getting your location, please wait',

  // find workers
  nearbyWorkers: 'Workers nearby',
  homeTitle: 'Who do you need today?',
  searchPh: 'Search name or skill',
  nowOnly: 'Now',
  anyone: 'Anyone',
  chooseWorker: 'Choose a worker',
  continueWith: (name: string) => `Continue with ${name}`,
  isAvailable: (name: string) => `${name} is available`,
  isBusy: (name: string) => `${name} is busy right now`,
  aboutAway: (d: string) => `About ${d} from you`,
  message: 'Message',
  callShort: 'Call',
  directionsTo: (name: string) => `Directions to ${name}`,
  close: 'Close',
  all: 'All',
  distance: 'Distance:',
  onlyAvailable: 'Available only',
  list: '☰ List',
  map: '🗺 Map',
  workersWithin: (n: number, km: number) => `${n} workers within ${km} km`,
  sortNear: 'Nearest',
  sortCheap: 'Cheapest',
  sortRating: 'Rating',
  noWorkers: 'No workers found in this range. Try a bigger distance.',
  years: (n: number) => `${n} yrs`,
  away: (d: string) => `${d} away`,
  video: '🎥 Video',
  perDay: '/day',
  available: 'Available',
  busy: 'Busy',
  rate: 'Rate',
  jobsDone: 'Jobs done',
  dist: 'Distance',
  atWork: '🎥 At work',
  expLine: (n: number) => `Experience: ${n} years`,
  availableNow: '🟢 Available now',
  busyNow: '🔴 Busy now',
  call: '📞 Call',
  directions: '🧭 Directions',
  waToWorker: (name: string) => `Hello ${name}, I found you on the Mazdoor app. Are you available for work?`,
  radarHint: (km: number) => `Outer circle = ${km} km · Tap a worker`,
  youAreHere: 'You are here',

  // video
  noVideo: 'No work video added yet',
  workVideo: '🎥 Video of your work',
  workVideoHint: 'Customers trust workers more when they can see their work. Add a video up to 1 minute.',
  record: '🎥 Record',
  fromGallery: '📁 From gallery',
  removeVideo: 'Remove video',
  removeVideoQ: 'Remove this video?',
  noPermission: 'Permission not given',
  cameraPerm: 'Allow camera access in Settings.',
  photosPerm: 'Allow photos access in Settings.',
  videoTooLong: 'Video too long',
  videoMax: (s: number) => `Please use a video of up to ${s} seconds.`,

  // post job
  postJob: 'Post a job',
  postJobSub: 'The job will be posted at your current location.',
  jobWhat: 'What is the job?',
  jobWhatPh: 'e.g. Build a boundary wall',
  jobDetails: 'Details',
  jobDetailsPh: 'How many days, what material is available...',
  jobSkill: 'What kind of worker?',
  howMany: 'How many people',
  ratePerPerson: 'Rs / day (per person)',
  post: 'Post',
  errJobTitle: 'Please write what the job is',
  posted: 'Job posted ✅',
  postedSub: 'Workers near you will see this job.',
  myJobs: 'My jobs',
  noMyJobs: "You haven't posted any jobs yet.",
  people: (n: number) => `${n} people`,
  acceptedCount: (n: number) => `Workers who accepted: ${n}`,
  remove: 'Remove',
  removeJobQ: 'Remove this job?',

  // nearby jobs
  nearbyJobs: 'Jobs nearby',
  youAreBusy: 'You are "Busy" — go to Profile and turn Online so people can find you.',
  jobsWithin: (n: number, km: number) => `${n} jobs within ${km} km`,
  noJobs: 'No jobs in this range. Try a bigger distance.',
  you: ' (you)',
  accepted: '✓ Accepted',
  accept: 'Accept job',
  waToCustomer: (title: string, name: string) =>
    `Hello, I saw your job "${title}" on the Mazdoor app. I'm ${name} and I'm ready to work.`,
  justNow: 'just now',
  minAgo: (n: number) => `${n} min ago`,
  hoursAgo: (n: number) => `${n} h ago`,
  daysAgo: (n: number) => `${n} d ago`,

  // profile
  profile: 'Profile',
  workerAccount: '🔨 Worker account',
  customerAccount: '🏠 Customer account',
  online: '🟢 Online / Available',
  offline: '🔴 Offline / Busy',
  onlineHint: 'When online, people nearby can find you.',
  skillLine: (skill: string, years: number) => `Skill: ${skill} · ${years} years experience`,
  saveRate: 'Save rate',
  saved: 'Saved ✅',
  updateLocation: '📍 Update location',
  locationUpdated: 'Location updated',
  aboutDemo: 'About this demo',
  aboutDemoText:
    'This is a test version: data is saved on your phone, and demo workers and jobs are shown near your location. To test both sides: become a worker and add a video, then log out and become a customer — you will see your own profile with its video in the list.',
  logout: 'Log out / Change role',
  logoutQ: 'Log out?',
};

type Dict = typeof en;

const ur: Dict = {
  appTagline: 'Qareeb mazdoor dhoondein, ya qareeb kaam paayein.',
  heroTitle: 'Hunarmand haath, qareeb hi.',
  heroBadge: 'Rating wale mazdoor aap ke qareeb',
  back: '‹ Wapas',
  yes: 'Haan',
  no: 'Nahi',
  locating: 'Aap ki location dhoond rahe hain...',
  locationDenied: 'Location ki ijazat nahi mili — Lahore dikhaya ja raha hai. Settings mein allow karein.',
  locationDefault: 'Lahore (default)',
  yourLocation: 'Aap ki location',
  location: 'Location...',
  language: 'Zaban',
  callFailed: 'Call nahi ho saki',
  waFailed: 'WhatsApp nahi khul saka',
  mapFailed: 'Map nahi khul saka',

  tabWorkers: 'Mazdoor',
  tabPost: 'Kaam post',
  tabJobs: 'Kaam',
  tabProfile: 'Profile',

  roleCustomer: 'Mujhe mazdoor chahiye',
  roleCustomerSub: 'Ghar / dukaan / plot par kaam karwana hai',
  roleWorker: 'Main mazdoor hoon',
  roleWorkerSub: 'Mujhe qareeb kaam chahiye',
  createWorkerProfile: 'Mazdoor profile banayein',
  yourDetails: 'Apni maloomat',
  name: 'Naam',
  mobile: 'Mobile number',
  yourSkill: 'Aap ka kaam (skill)',
  dailyRate: 'Dihari (Rs. per day)',
  experience: 'Tajurba (saal)',
  start: 'Shuru karein',
  errName: 'Naam likhein',
  errPhone: '03 se shuru hone wala 11 digit ka mobile number likhein (03XXXXXXXXX)',
  errLocation: 'Location mil rahi hai, thora intezar karein',

  nearbyWorkers: 'Qareeb mazdoor',
  homeTitle: 'Aaj kis ki zaroorat hai?',
  searchPh: 'Naam ya kaam dhoondein',
  nowOnly: 'Abhi',
  anyone: 'Koi bhi',
  chooseWorker: 'Mazdoor chunein',
  continueWith: (name) => `${name} ke sath aage barhein`,
  isAvailable: (name) => `${name} available hai`,
  isBusy: (name) => `${name} abhi busy hai`,
  aboutAway: (d) => `Aap se taqreeban ${d} door`,
  message: 'Message',
  callShort: 'Call',
  directionsTo: (name) => `${name} tak raasta`,
  close: 'Band karein',
  all: 'Sab',
  distance: 'Fasla:',
  onlyAvailable: 'Sirf available',
  list: '☰ List',
  map: '🗺 Map',
  workersWithin: (n, km) => `${n} mazdoor ${km} km ke andar`,
  sortNear: 'Qareeb',
  sortCheap: 'Sasta',
  sortRating: 'Rating',
  noWorkers: 'Is fasle mein koi mazdoor nahi mila. Fasla barha kar dekhein.',
  years: (n) => `${n} saal`,
  away: (d) => `${d} door`,
  video: '🎥 Video',
  perDay: '/din',
  available: 'Available',
  busy: 'Busy',
  rate: 'Dihari',
  jobsDone: 'Kaam kiye',
  dist: 'Fasla',
  atWork: '🎥 Kaam karte hue',
  expLine: (n) => `Tajurba: ${n} saal`,
  availableNow: '🟢 Abhi available',
  busyNow: '🔴 Abhi busy',
  call: '📞 Call',
  directions: '🧭 Raasta dekhein',
  waToWorker: (name) => `Assalam o Alaikum ${name}, Mazdoor app se rabta kar raha hoon. Kaam ke liye available hain?`,
  radarHint: (km) => `Bahar wala daira = ${km} km · Mazdoor par tap karein`,
  youAreHere: 'Aap yahan hain',

  noVideo: 'Kaam ki video abhi nahi lagayi gayi',
  workVideo: '🎥 Kaam karte hue video',
  workVideoHint: 'Customer aap ki video dekh kar zyada bharosa karte hain. 1 minute tak ki video lagayein.',
  record: '🎥 Record',
  fromGallery: '📁 Gallery se',
  removeVideo: 'Video hata dein',
  removeVideoQ: 'Video hatani hai?',
  noPermission: 'Ijazat nahi mili',
  cameraPerm: 'Camera ki ijazat Settings mein dein.',
  photosPerm: 'Photos ki ijazat Settings mein dein.',
  videoTooLong: 'Video lambi hai',
  videoMax: (s) => `Zyada se zyada ${s} second ki video lagayein.`,

  postJob: 'Kaam post karein',
  postJobSub: 'Aap ki mojooda location par kaam post hoga.',
  jobWhat: 'Kaam kya hai?',
  jobWhatPh: 'Misal: Deewar banwani hai',
  jobDetails: 'Tafseel',
  jobDetailsPh: 'Kitne din, kya saman maujood hai...',
  jobSkill: 'Kis qism ka mazdoor?',
  howMany: 'Kitne bande',
  ratePerPerson: 'Rs / din (fi banda)',
  post: 'Post karein',
  errJobTitle: 'Kaam ka naam likhein',
  posted: 'Kaam post ho gaya ✅',
  postedSub: 'Qareeb ke mazdooron ko yeh kaam nazar aayega.',
  myJobs: 'Mere kaam',
  noMyJobs: 'Abhi koi kaam post nahi kiya.',
  people: (n) => `${n} bande`,
  acceptedCount: (n) => `Haan karne wale mazdoor: ${n}`,
  remove: 'Hata dein',
  removeJobQ: 'Kaam hatana hai?',

  nearbyJobs: 'Qareeb kaam',
  youAreBusy: 'Aap "Busy" hain — Profile mein ja kar Online karein taake log aap ko dekh sakein.',
  jobsWithin: (n, km) => `${n} kaam ${km} km ke andar`,
  noJobs: 'Is fasle mein koi kaam nahi. Fasla barha kar dekhein.',
  you: ' (aap)',
  accepted: '✓ Haan kar di',
  accept: 'Kaam qubool',
  waToCustomer: (title, name) =>
    `Assalam o Alaikum, Mazdoor app par aap ka kaam "${title}" dekha. Main ${name} hoon, kaam ke liye tayyar hoon.`,
  justNow: 'abhi',
  minAgo: (n) => `${n} min pehle`,
  hoursAgo: (n) => `${n} ghante pehle`,
  daysAgo: (n) => `${n} din pehle`,

  profile: 'Profile',
  workerAccount: '🔨 Mazdoor account',
  customerAccount: '🏠 Customer account',
  online: '🟢 Online / Available',
  offline: '🔴 Offline / Busy',
  onlineHint: 'Online hon ge to qareeb log aap ko dhoond sakein ge.',
  skillLine: (skill, years) => `Skill: ${skill} · Tajurba ${years} saal`,
  saveRate: 'Rate save karein',
  saved: 'Save ho gaya ✅',
  updateLocation: '📍 Location update karein',
  locationUpdated: 'Location update ho gayi',
  aboutDemo: 'Demo ke baare mein',
  aboutDemoText:
    'Yeh test version hai: data aap ke phone par save hota hai aur aap ki location ke qareeb demo mazdoor aur kaam dikhaye jate hain. Dono taraf test karne ke liye: mazdoor ban kar video lagayein, phir logout kar ke customer banein — aap ko apni profile video ke sath list mein nazar aayegi.',
  logout: 'Logout / Role badlein',
  logoutQ: 'Logout?',
};

export const STRINGS: Record<Lang, Dict> = { en, ur };

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx>({ lang: 'en', t: en, setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v === 'en' || v === 'ur') setLangState(v);
    });
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(KEY, l);
  };
  setCurrentLang(lang);
  return <LangContext.Provider value={{ lang, t: STRINGS[lang], setLang }}>{children}</LangContext.Provider>;
}

/** Current language strings: `const { t } = useT(); t.post` or `t.jobsWithin(3, 10)`. */
export const useT = () => useContext(LangContext);

/** Non-React access (e.g. in alerts fired from helper functions). */
let current: Lang = 'en';
export const setCurrentLang = (l: Lang) => (current = l);
export const tNow = () => STRINGS[current];
