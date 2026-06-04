declare module 'expo-firebase-crashlytics' {
  export function getCrashlytics(): any;
  export function log(message: string): void;
  export function recordError(error: Error): void;
  export function crash(): void;
  export function setCrashlyticsCollectionEnabled(enabled: boolean): void;
}
