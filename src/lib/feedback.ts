let audio: AudioContext | null = null;
let preferredVoice: SpeechSynthesisVoice | null = null;
let voicesReady = false;

function getCtx() {
  if (!audio) audio = new AudioContext();
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

function tone(freq: number, duration: number, type: OscillatorType, volume: number, delay = 0) {
  const ctx = getCtx();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = freq;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  const start = ctx.currentTime + delay;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

export function warmUpAudio() {
  try {
    getCtx();
  } catch {
    /* sessiz kal */
  }
}

export function playPop() {
  try {
    tone(540, 0.12, "sine", 0.07);
    tone(760, 0.1, "triangle", 0.04, 0.05);
  } catch {
    /* sessiz kal */
  }
}

export function playBonk() {
  try {
    tone(196, 0.16, "triangle", 0.05);
    tone(140, 0.18, "sine", 0.04, 0.06);
  } catch {
    /* sessiz kal */
  }
}

export function playSuccess() {
  try {
    tone(523, 0.16, "triangle", 0.07);
    tone(659, 0.16, "triangle", 0.07, 0.1);
    tone(784, 0.24, "triangle", 0.08, 0.2);
    tone(1046, 0.28, "sine", 0.05, 0.32);
    const ctx = getCtx();
    const length = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.18;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate([18, 30, 18]);
    }
  } catch {
    /* sessiz kal */
  }
}

let speechToken = 0;

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  if (!lang.startsWith("tr")) return -1000;

  let score = 40;
  if (lang === "tr-tr") score += 12;
  if (/premium|enhanced|neural|natural|online|google|microsoft|siri/.test(name)) score += 50;
  if (/yelda|emel|tolga|filiz|i[sş]ıl|cem /.test(name)) score += 30;
  if (/compact|eloquence|novelty|whisper|zarvox|bad news|good news|pipes|trinoids/.test(name)) {
    score -= 40;
  }
  if (voice.localService) score += 8;
  if (/female|kadın|woman|girl/.test(name)) score += 4;
  return score;
}

function pickTurkishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const ranked = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  const best = ranked[0];
  if (!best || scoreVoice(best) < 0) return null;
  preferredVoice = best;
  voicesReady = true;
  return best;
}

export function warmUpSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  pickTurkishVoice();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    preferredVoice = null;
    pickTurkishVoice();
  });
}

function softenForSpeech(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/([.!?])\s*/g, "$1 ")
    .replace(/,\s*/g, ", ")
    .trim();
}

function makeUtterance(text: string) {
  const utterance = new SpeechSynthesisUtterance(softenForSpeech(text));
  utterance.lang = "tr-TR";
  // Daha doğal anlatıcı: düşük pitch, sakin tempo (4–6 yaş için net)
  utterance.rate = 0.88;
  utterance.pitch = 0.98;
  utterance.volume = 1;
  const voice = preferredVoice ?? pickTurkishVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || "tr-TR";
  }
  return utterance;
}

export function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  const token = ++speechToken;
  const start = () => {
    if (token !== speechToken) return;
    synth.cancel();
    // Chrome bazen cancel sonrası speak'i yutar; kısa gecikme daha güvenilir
    window.setTimeout(() => {
      if (token !== speechToken) return;
      synth.speak(makeUtterance(text));
    }, 40);
  };
  if (voicesReady || synth.getVoices().length > 0) {
    start();
    return;
  }
  const onVoices = () => {
    pickTurkishVoice();
    start();
  };
  synth.addEventListener("voiceschanged", onVoices, { once: true });
  window.setTimeout(() => {
    synth.removeEventListener("voiceschanged", onVoices);
    if (token === speechToken) {
      pickTurkishVoice();
      start();
    }
  }, 500);
}
