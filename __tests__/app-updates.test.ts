import Storage from 'expo-sqlite/kv-store';
import * as InAppUpdates from 'expo-in-app-updates';
import { Platform } from 'react-native';

import { checkForAppUpdate } from '@/app-updates/check-for-app-update';

const mocked = jest.mocked(InAppUpdates);
const morning = new Date(2026, 11, 7, 9, 0);
const sameEvening = new Date(2026, 11, 7, 20, 0);
const nextMorning = new Date(2026, 11, 8, 9, 30);

beforeEach(() => {
  (Storage as unknown as { clear: () => void }).clear();
  jest.clearAllMocks();
  jest.replaceProperty(Platform, 'OS', 'android');
});

describe('checkForAppUpdate', () => {
  it('starts a flexible update when Play has a newer version', async () => {
    mocked.checkForUpdate.mockResolvedValueOnce({ updateAvailable: true, flexibleAllowed: true });

    await checkForAppUpdate(morning);

    expect(mocked.startUpdate).toHaveBeenCalledWith(false);
  });

  it('does nothing when the app is up to date', async () => {
    await checkForAppUpdate(morning);

    expect(mocked.startUpdate).not.toHaveBeenCalled();
  });

  it('asks Play at most once a day', async () => {
    await checkForAppUpdate(morning);
    await checkForAppUpdate(sameEvening);
    expect(mocked.checkForUpdate).toHaveBeenCalledTimes(1);

    await checkForAppUpdate(nextMorning);
    expect(mocked.checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('tries again on the next launch when offline', async () => {
    mocked.checkForUpdate.mockRejectedValueOnce(new Error('offline'));

    await checkForAppUpdate(morning);
    await checkForAppUpdate(sameEvening);

    expect(mocked.checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('tries again on the next launch when the update fails to start', async () => {
    const update = { updateAvailable: true, flexibleAllowed: true };
    mocked.checkForUpdate.mockResolvedValueOnce(update).mockResolvedValueOnce(update);
    mocked.startUpdate.mockRejectedValueOnce(new Error('Play is busy'));

    await checkForAppUpdate(morning);
    await checkForAppUpdate(sameEvening);

    expect(mocked.startUpdate).toHaveBeenCalledTimes(2);
  });

  it('tries again on the next launch when Play declines to start the update', async () => {
    const update = { updateAvailable: true, flexibleAllowed: true };
    mocked.checkForUpdate.mockResolvedValueOnce(update).mockResolvedValueOnce(update);
    mocked.startUpdate.mockResolvedValueOnce(false);

    await checkForAppUpdate(morning);
    await checkForAppUpdate(sameEvening);

    expect(mocked.checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('skips iOS, which has no in-app updates', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');

    await checkForAppUpdate(morning);

    expect(mocked.checkForUpdate).not.toHaveBeenCalled();
  });
});
