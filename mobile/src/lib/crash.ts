import Constants from "expo-constants";

/** Loads Crashlytics once at startup so it records native crashes and fatal JS errors; a no-op without Firebase. */
export function initCrash() {
  if (!(Constants.expoConfig?.extra as { firebase?: boolean } | undefined)?.firebase) return;
  try {
    const m = require("@react-native-firebase/crashlytics") as { getCrashlytics(): unknown; setCrashlyticsCollectionEnabled(c: unknown, on: boolean): Promise<void> };
    void m.setCrashlyticsCollectionEnabled(m.getCrashlytics(), !__DEV__).catch(() => {});
  } catch { /* crash reporting only */ }
}
