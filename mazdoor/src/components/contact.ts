import { Alert, Linking, Platform } from 'react-native';
import { tNow } from '../i18n';

export function callNumber(phone: string) {
  Linking.openURL(`tel:${phone}`).catch(() => Alert.alert(tNow().callFailed, phone));
}

export function whatsapp(phone: string, text: string) {
  // Pakistani numbers: 03XXXXXXXXX -> 923XXXXXXXXX
  const intl = phone.replace(/\D/g, '').replace(/^0/, '92');
  Linking.openURL(`https://wa.me/${intl}?text=${encodeURIComponent(text)}`).catch(() =>
    Alert.alert(tNow().waFailed),
  );
}

export function openDirections(lat: number, lng: number) {
  const url =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  Linking.openURL(url).catch(() => Alert.alert(tNow().mapFailed));
}
