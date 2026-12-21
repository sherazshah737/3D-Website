import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

const DIR = 'work-videos/';
const MAX_SECONDS = 60;

/**
 * Lets a worker record or pick a video of their work and keeps a copy in the app's
 * own storage. Returns the stored file name (not a full path, because the app's
 * folder path can change between launches), or null if cancelled.
 */
export async function pickWorkVideo(source: 'camera' | 'library'): Promise<string | null> {
  const perm =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Ijazat nahi mili', source === 'camera' ? 'Camera ki ijazat Settings mein dein.' : 'Photos ki ijazat Settings mein dein.');
    return null;
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['videos'],
    videoMaxDuration: MAX_SECONDS,
    videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
    allowsEditing: true,
  };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets?.[0]) return null;

  const asset = res.assets[0];
  if (asset.duration && asset.duration / 1000 > MAX_SECONDS + 1) {
    Alert.alert('Video lambi hai', `Zyada se zyada ${MAX_SECONDS} second ki video lagayein.`);
    return null;
  }
  const base = FileSystem.documentDirectory;
  if (!base) return asset.uri;
  await FileSystem.makeDirectoryAsync(base + DIR, { intermediates: true }).catch(() => {});
  const ext = (asset.uri.split('.').pop() || 'mp4').split('?')[0];
  const name = `${DIR}${Date.now()}.${ext}`;
  await FileSystem.copyAsync({ from: asset.uri, to: base + name });
  return name;
}

/** Turns a stored video reference into something the player can open. */
export function videoUri(ref?: string): string | null {
  if (!ref) return null;
  if (/^(https?|file):/.test(ref)) return ref;
  return (FileSystem.documentDirectory ?? '') + ref;
}

export async function deleteWorkVideo(ref?: string) {
  const uri = videoUri(ref);
  if (uri?.startsWith('file:')) await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
