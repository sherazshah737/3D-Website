# 👷 Mazdoor (مزدور)

Uber jaisi app, lekin construction ke mazdooron ke liye. Expo (React Native) par bani hai.

## Features
**Customer (jinhein kaam karwana hai)**
- Qareeb ke mazdoor dhoondein — GPS location se
- Fasla filter: 2 / 5 / 10 / 25 / 50 km
- Skill filter: Labour, Mistri, Electrician, Plumber, Painter, Carpenter, Welder, Tile, Steel fixer
- "Sirf available" filter, sort by Qareeb / Sasta / Rating
- List view aur Map view (radius circle ke sath)
- Mazdoor ki profile mein uski kaam karte hue video
- Mazdoor ko direct Call, WhatsApp, ya raasta (Maps)
- Kaam post karein aur dekhein kis mazdoor ne haan ki

**Mazdoor**
- Profile: skill, dihari, tajurba
- Qareeb posted kaam fasla filter ke sath
- Kaam qubool karein, customer ko call/WhatsApp
- Online / Busy toggle, rate update
- Kaam karte hue video (1 minute tak) — camera se record ya gallery se; customer ko profile mein nazar aati hai

## Language
App English aur Roman Urdu dono mein hai (default English). Pehli screen ya Profile mein switch karein.

## iPhone par test karein
1. iPhone par App Store se **Expo Go** install karein.
2. Apne computer par:
   ```bash
   cd mazdoor
   npm install
   npx expo start --tunnel
   ```
3. Terminal mein QR code aayega — iPhone ke **Camera** se scan karein, Expo Go mein app khul jayegi.

## Note
Yeh abhi test version hai: data phone par (AsyncStorage) save hota hai aur aap ki location ke qareeb
demo mazdoor aur kaam dikhaye jate hain. Asli users ke liye backend (Firebase / Supabase) lagana hoga —
sirf `src/data/store.ts` ki functions badalni hongi.

## Map ke baare mein
- `react-native-maps` ka version **1.29.11** hi rakhein (Expo SDK 58 ke sath yahi match karta hai). Purana 1.20.1
  iPhone par `AIRMap` dhoondta hai aur "View config not found for component 'AIRMap'" crash deta hai.
- Expo Snack 1.29.11 ko build nahi kar pata, is liye Snack link mein asli map ki jagah **radar view** hai.
- Agar kisi wajah se native map load na ho, app crash nahi hoti: `SafeMap` khud radar view dikha deta hai.

## Icons
Saare icons SVG hain (`src/components/Icon.tsx`, `react-native-svg` se). Shapes [Lucide](https://lucide.dev) se li gayi hain
(ISC License, Copyright (c) Lucide Icons and Contributors). Snack link mein `react-native-svg` 15.15.5 use hota hai kyun ke
Snack 15.16.x build nahi kar pata; dono ke native components ek jaise hain.
