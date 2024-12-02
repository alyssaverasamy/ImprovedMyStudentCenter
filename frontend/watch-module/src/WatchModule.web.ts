import { registerWebModule, NativeModule } from 'expo';

import { WatchModuleEvents } from './WatchModule.types';

class WatchModule extends NativeModule<WatchModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
}

export default registerWebModule(WatchModule);
