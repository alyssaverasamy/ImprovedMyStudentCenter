// Reexport the native module. On web, it will be resolved to WatchModule.web.ts
// and on native platforms to WatchModule.ts
export { default } from './WatchModule';
export { default as WatchModuleView } from './WatchModuleView';
export * from  './WatchModule.types';
