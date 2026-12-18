import { checkForUpdate, startUpdate } from 'expo-in-app-updates';
import Storage from 'expo-sqlite/kv-store';
import { Platform } from 'react-native';

const LAST_CHECK_KEY = 'lastAppUpdateCheck';
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

export async function checkForAppUpdate(now = new Date()): Promise<void> {
  if (Platform.OS !== 'android') return;
  const lastCheck = Number(Storage.getItemSync(LAST_CHECK_KEY) ?? 0);
  if (now.getTime() - lastCheck < CHECK_INTERVAL_MS) return;

  try {
    const update = await checkForUpdate();
    const canStart = update.updateAvailable && update.flexibleAllowed;
    if (canStart && !(await startUpdate(false))) return;
    Storage.setItemSync(LAST_CHECK_KEY, String(now.getTime()));
  } catch {
    // Offline, or not installed from Google Play: try again on the next launch.
  }
}
