import { useIsFocused } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';

import { getLatestAvurudu, type Nakath } from '@/data/nakath';
import { previewedNow, useClockOffset } from '@/clock/app-clock';
import { useNow } from '@/clock/use-now';
import { createNakathSpeech } from '@/read-aloud/nakath-speech';
import {
  getAnnouncementsAfter,
  getNextNakath,
  getStartTime,
  isReadAloudWindow,
  ONE_MINUTE,
  WARNING_MINUTES,
} from '@/read-aloud/read-aloud-schedule';

const KEEP_AWAKE_TAG = 'read-aloud';

type SpeechLanguage = { language: string; voiceLanguage: string };

async function findSpeechLanguage(language: string): Promise<SpeechLanguage | null> {
  const voices = await Speech.getAvailableVoicesAsync();
  const voiceLanguageFor = (code: string) =>
    voices.find((voice) => voice.language.toLowerCase().split(/[-_]/)[0] === code)?.language;

  const ownVoice = voiceLanguageFor(language);
  if (ownVoice) return { language, voiceLanguage: ownVoice };
  const englishVoice = voiceLanguageFor('en');
  return englishVoice ? { language: 'en', voiceLanguage: englishVoice } : null;
}

export function useReadAloud(items: Nakath[]) {
  const { i18n } = useTranslation();
  const clockOffsetMs = useClockOffset();
  const now = useNow();
  const [speechLanguage, setSpeechLanguage] = useState<SpeechLanguage | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    findSpeechLanguage(i18n.language)
      .then((found) => active && setSpeechLanguage(found))
      .catch(() => active && setSpeechLanguage(null));
    return () => {
      active = false;
    };
  }, [i18n.language]);

  const isFocused = useIsFocused();
  if (enabled && !isFocused) setEnabled(false);

  useEffect(() => {
    if (!enabled || !speechLanguage) return;

    const { language, voiceLanguage } = speechLanguage;
    const spokenItems = getLatestAvurudu(language)?.items ?? [];
    const speech = createNakathSpeech(i18n.getFixedT(language), language);
    const say = (text: string) => Speech.speak(text, { language: voiceLanguage });
    const getNow = () => previewedNow(clockOffsetMs);
    let finished = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function finish() {
      say(speech.finished());
      finished = true;
      setEnabled(false);
    }

    function scheduleFrom(index: number) {
      const announcement = announcements[index];
      if (!announcement) return;
      timer = setTimeout(
        () => {
          const { kind, nakath } = announcement;
          say(kind === 'warning' ? speech.warning(nakath, WARNING_MINUTES) : speech.start(nakath));
          if (index === announcements.length - 1) finish();
          else scheduleFrom(index + 1);
        },
        Math.max(0, announcement.at.getTime() - getNow().getTime()),
      );
    }

    const startedAt = getNow();
    const announcements = getAnnouncementsAfter(spokenItems, startedAt);
    const next = getNextNakath(spokenItems, startedAt);
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => undefined);

    if (!next) {
      finish();
    } else {
      const minutesLeft = Math.ceil(
        (getStartTime(next).getTime() - startedAt.getTime()) / ONE_MINUTE,
      );
      say(minutesLeft <= WARNING_MINUTES ? speech.warning(next, minutesLeft) : speech.nextUp(next));
      scheduleFrom(0);
    }

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setEnabled(false);
    });

    return () => {
      clearTimeout(timer);
      appStateSubscription.remove();
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
      if (!finished) Speech.stop().catch(() => undefined);
    };
  }, [enabled, speechLanguage, clockOffsetMs, i18n]);

  const available = speechLanguage !== null && isReadAloudWindow(items, now);

  return {
    available,
    enabled: available && enabled,
    nextNakath: getNextNakath(items, now),
    toggle: () => setEnabled((current) => !current),
  };
}
