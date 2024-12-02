import * as React from 'react';

import { WatchModuleViewProps } from './WatchModule.types';

export default function WatchModuleView(props: WatchModuleViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
