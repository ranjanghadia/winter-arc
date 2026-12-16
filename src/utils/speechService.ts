/**
 * Web Speech API Audio Service for Daily Brief (Hinglish / Indian English / Hindi)
 * Zero external API cost — runs natively in modern desktop & mobile browsers.
 */

export interface SpeechVoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function getAvailableVoices(): SpeechVoiceOption[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.map((v) => ({
    name: v.name,
    lang: v.lang,
    voiceURI: v.voiceURI,
  }));
}

export function pickPreferredHinglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Prefer Indian English (en-IN) first because it reads Hinglish cleanly, then Hindi (hi-IN), then English
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
    voices.find((v) => v.name.toLowerCase().includes('india')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function pauseSpeaking(): void {
  if (!isSpeechSupported()) return;
  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (!isSpeechSupported()) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export function speakText(
  text: string,
  options?: {
    rate?: number;
    voiceURI?: string;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported()) {
    options?.onError?.();
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();

  let selectedVoice: SpeechSynthesisVoice | null = null;
  if (options?.voiceURI) {
    selectedVoice = voices.find((v) => v.voiceURI === options.voiceURI) || null;
  }
  if (!selectedVoice) {
    selectedVoice = pickPreferredHinglishVoice();
  }

  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  } else {
    utterance.lang = 'en-IN';
  }

  utterance.rate = options?.rate ?? 1.0;
  utterance.pitch = 1.0;

  utterance.onstart = () => options?.onStart?.();
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onError?.();

  window.speechSynthesis.speak(utterance);
}
