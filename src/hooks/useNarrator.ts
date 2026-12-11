import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../i18n/translations';

interface UseNarratorOptions {
  language: Language;
  enabled: boolean;
  rate: number;
  onChapterComplete?: () => void;
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language
): SpeechSynthesisVoice | undefined {
  const prefix = lang === 'th' ? 'th' : 'ja';
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return undefined;

  // Prefer Microsoft Natural/Online or Google voices for smooth human-like prosody
  const natural = matching.find((v) =>
    /natural|online|google|premwadee|niwat|nanami|keita|ayumi|haruka/i.test(v.name)
  );
  return natural ?? matching[0];
}

/**
 * Prepares text so TTS engines read numbers, model codes, and pauses fluidly
 * without robotic mid-word stutters.
 */
function prepareSpokenText(text: string, lang: Language): string {
  if (lang === 'th') {
    return text
      .replace(/CAC406/g, 'ซีเอซี สี่ศูนย์หก')
      .replace(/GD-30/g, 'จีดี สามสิบ')
      .replace(/AL-150/g, 'เอแอล หนึ่งร้อยห้าสิบ')
      .replace(/AF-5B-1/g, 'เอเอฟ ห้าบี หนึ่ง')
      .replace(/1,120/g, 'หนึ่งพันหนึ่งร้อยยี่สิบ')
      .replace(/1,200/g, 'หนึ่งพันสองร้อย')
      .replace(/1,220/g, 'หนึ่งพันสองร้อยยี่สิบ')
      .replace(/1,100/g, 'หนึ่งพันหนึ่งร้อย')
      .replace(/[!?]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return text
    .replace(/CAC406/g, 'シーエーシーよんまるろく')
    .replace(/GD-30/g, 'ジーディーさんじゅう')
    .replace(/AL-150/g, 'エーエルひゃくごじゅう')
    .replace(/！+/g, '。')
    .replace(/？+/g, '？')
    .trim();
}

export function useNarrator({
  language,
  enabled,
  rate,
  onChapterComplete,
}: UseNarratorOptions) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelledRef = useRef(false);
  const onCompleteRef = useRef(onChapterComplete);

  useEffect(() => {
    onCompleteRef.current = onChapterComplete;
  }, [onChapterComplete]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, audioUrl?: string) => {
      stop();
      if (!enabled || !text) return;

      cancelledRef.current = false;

      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        audio.onended = () => {
          setIsSpeaking(false);
          if (!cancelledRef.current) onCompleteRef.current?.();
        };
        audio.onerror = () => setIsSpeaking(false);
        audioRef.current = audio;
        setIsSpeaking(true);
        audio.play().catch(() => setIsSpeaking(false));
        return;
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      const availableVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const chosenVoice = pickBestVoice(availableVoices, language);

      const utterance = new SpeechSynthesisUtterance(prepareSpokenText(text, language));
      utterance.lang = language === 'th' ? 'th-TH' : 'ja-JP';
      if (chosenVoice) utterance.voice = chosenVoice;

      // Smooth, natural pace without mid-utterance pause/resume glitches
      utterance.rate = Math.max(0.78, Math.min(1.2, rate));
      utterance.pitch = 1.03;

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        if (!cancelledRef.current) {
          onCompleteRef.current?.();
        }
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [enabled, language, rate, stop, voices]
  );

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { speak, stop, isSpeaking };
}
