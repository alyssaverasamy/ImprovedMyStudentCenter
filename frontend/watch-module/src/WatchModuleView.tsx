import { requireNativeView } from 'expo';
import * as React from 'react';

import { WatchModuleViewProps } from './WatchModule.types';

const NativeView: React.ComponentType<WatchModuleViewProps> =
  requireNativeView('WatchModule');

export default function WatchModuleView(props: WatchModuleViewProps) {
  return <NativeView {...props} />;
}
