// Browser text-to-speech in Hebrew, used when a recorded clip is missing.
const synth = () => (typeof window !== "undefined" ? window.speechSynthesis : undefined);

function hebrewVoice() {
  const voices = synth()?.getVoices() ?? [];
  return voices.find((v) => /^(he|iw)/i.test(v.lang ?? ""));
}

let current = null;

export function stopSpeaking() {
  current = null;
  synth()?.cancel();
}

export function speak(id, lines, onDone) {
  const s = synth();
  if (!s) {
    onDone?.();
    return;
  }
  s.cancel();
  current = id;
  const voice = hebrewVoice();
  lines.forEach((line, i) => {
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "he-IL";
    if (voice) u.voice = voice;
    u.rate = 0.9;
    if (i === lines.length - 1) u.onend = () => current === id && onDone?.();
    u.onerror = () => current === id && onDone?.();
    s.speak(u);
  });
}
