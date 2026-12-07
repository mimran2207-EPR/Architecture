import * as React from "react";
import { speak, stopSpeaking } from "./speech.js";

// One shared player for the recorded narration (public/audio/<concept>/<part>.mp3).
// A "track" is a list of parts; if a file is missing, its text is read by the
// browser's Hebrew voice instead and the track carries on.
let player = null;
let playingId = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export function stopAudio() {
  playingId = null;
  if (player) {
    player.onended = null;
    player.onerror = null;
    player.pause();
  }
  stopSpeaking();
  notify();
}

/** Play a single clip (id, url, fallback text lines). */
export function playAudio(id, url, text) {
  playTrack(id, [{ url, text }]);
}

/** Play several clips in a row. parts: [{ url, text: string[] }] */
export function playTrack(id, parts) {
  stopAudio();
  playingId = id;
  notify();
  player ??= new Audio();
  let index = 0;

  const next = () => {
    if (playingId !== id) return;
    if (index >= parts.length) {
      stopAudio();
      return;
    }
    const part = parts[index++];
    const fallback = () => {
      if (playingId !== id) return;
      // read the remaining text with speech synthesis
      const rest = [part, ...parts.slice(index)].flatMap((p) => p.text);
      index = parts.length;
      speak(id, rest, () => playingId === id && stopAudio());
    };
    player.onended = next;
    player.onerror = fallback;
    player.src = part.url;
    player.play().catch(fallback);
  };
  next();
}

export function useAudio(id) {
  const [, force] = React.useState(0);
  React.useEffect(() => {
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return playingId === id;
}
