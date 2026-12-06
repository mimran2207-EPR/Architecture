import * as React from "react";
import { speak, stopSpeaking } from "./speech.js";

export let audioEl = null;

export let playingAudioId = null;

export const audioListeners = new Set();

export const notifyAudio = () => audioListeners.forEach((o) => o());

export function stopAudio() {
  playingAudioId = null;
  audioEl?.pause();
  stopSpeaking();
  notifyAudio();
}

export function playAudio(o, e, i) {
  stopAudio();
  playingAudioId = o;
  notifyAudio();
  audioEl ??= new Audio();
  audioEl.onended = () => playingAudioId === o && stopAudio();
  audioEl.onerror = () => {
    if (playingAudioId === o) {
      speak(o, i);
    }
  };
  audioEl.src = e;
  audioEl.play().catch(() => playingAudioId === o && speak(o, i));
}

export function useAudio(o) {
  const [, setE] = React.useState(0);
  React.useEffect(() => {
    const i = () => setE((r) => r + 1);
    audioListeners.add(i);
    return () => {
      audioListeners.delete(i);
    };
  }, []);
  return playingAudioId === o;
}
