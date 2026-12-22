// Android: react-native-maps needs a Google Maps API key, and without one the native map
// crashes the app. Until a key is added in app.json (android.config.googleMaps.apiKey),
// use the radar view on Android.
export { default } from './WorkersRadar';
