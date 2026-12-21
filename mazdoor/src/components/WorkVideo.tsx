import { VideoView, useVideoPlayer } from 'expo-video';
import React from 'react';
import { Text, View } from 'react-native';
import { videoUri } from '../data/video';
import { colors } from '../theme';
import { Icon } from './Icon';
import { useT } from '../i18n';

/** Plays a worker's "kaam karte hue" video with the native controls. */
export default function WorkVideo({ source, height = 220 }: { source?: string; height?: number }) {
  const uri = videoUri(source);
  const { t } = useT();
  if (!uri) {
    return (
      <View style={{ height: 90, borderRadius: 14, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="video" size={24} color={colors.muted} />
        <Text style={{ color: colors.muted, marginTop: 4 }}>{t.noVideo}</Text>
      </View>
    );
  }
  return <Player key={uri} uri={uri} height={height} />;
}

function Player({ uri, height }: { uri: string; height: number }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <VideoView
      player={player}
      style={{ width: '100%', height, borderRadius: 14, backgroundColor: '#000' }}
      contentFit="cover"
      nativeControls
      fullscreenOptions={{ enable: true }}
    />
  );
}
