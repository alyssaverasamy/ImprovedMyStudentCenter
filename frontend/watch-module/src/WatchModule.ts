import { NativeModule, requireNativeModule } from 'expo';

import { WatchModuleEvents } from './WatchModule.types';

declare class WatchModule extends NativeModule<WatchModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<WatchModule>('WatchModule');
