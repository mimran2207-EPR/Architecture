import * as React from "react";

export const getSynth = () =>
  typeof window !== "undefined" ? window.speechSynthesis : undefined;

export function pickHebrewVoice() {
  const o = getSynth()?.getVoices() ?? [];
  return (
    o.find((e) => e.lang?.toLowerCase().startsWith("he")) ??
    o.find((e) => e.lang?.toLowerCase().startsWith("iw"))
  );
}

export let speakingId = null;

export const speechListeners = new Set();

export const notifySpeech = () => speechListeners.forEach((o) => o());

export function stopSpeaking() {
  speakingId = null;
  getSynth()?.cancel();
  notifySpeech();
}

export function speak(o, e) {
  const i = getSynth();
  if (!i) {
    return;
  }
  i.cancel();
  speakingId = o;
  notifySpeech();
  const r = pickHebrewVoice();
  e.forEach((l, c) => {
    const d = new SpeechSynthesisUtterance(l);
    d.lang = "he-IL";
    if (r) {
      d.voice = r;
    }
    d.rate = 0.9;
    if (c === e.length - 1) {
      d.onend = () => speakingId === o && stopSpeaking();
    }
    d.onerror = () => speakingId === o && stopSpeaking();
    i.speak(d);
  });
}

export function useSpeech(o) {
  const [, setE] = React.useState(0);
  const [i, setI] = React.useState(() => !!pickHebrewVoice());
  React.useEffect(() => {
    const l = () => setE((m) => m + 1);
    speechListeners.add(l);
    const c = getSynth();
    const d = () => setI(!!pickHebrewVoice());
    c?.addEventListener?.("voiceschanged", d);
    return () => {
      speechListeners.delete(l);
      c?.removeEventListener?.("voiceschanged", d);
    };
  }, []);
  return {
    playing: speakingId === o,
    supported: !!getSynth(),
    hebrew: i,
  };
}
