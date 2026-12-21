import React from 'react';
import WorkersMap from './WorkersMap';
import WorkersRadar from './WorkersRadar';

type Props = React.ComponentProps<typeof WorkersRadar>;

/**
 * Shows the real map, but if the native map can't load (for example the
 * react-native-maps JS version doesn't match the one built into Expo Go, which
 * throws "View config not found for component 'AIRMap'"), falls back to the
 * radar view instead of crashing the app.
 */
export default class SafeMap extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Native map unavailable, showing radar view instead:', error);
  }

  render() {
    return this.state.failed ? <WorkersRadar {...this.props} /> : <WorkersMap {...this.props} />;
  }
}
