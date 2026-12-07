// audio.js - one job: small procedural WebAudio sounds, made in code, no files.

let audioContext = null;
let masterGain = null;
let ambientStarted = false;

export function ensureAudioStarted() {
  if (audioContext) {
    if (audioContext.state === "suspended") audioContext.resume();
    return;
  }
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioContext.destination);
    startAmbientWaves();
  } catch (err) {
    audioContext = null;
  }
}

export function setMuted(muted) {
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
}

function playTone(frequency, seconds, type, volume, slideTo) {
  if (!audioContext || !masterGain) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function playNoiseBurst(seconds, volume, filterFrequency) {
  if (!audioContext || !masterGain) return;
  const now = audioContext.currentTime;
  const length = Math.max(1, Math.floor(audioContext.sampleRate * seconds));
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFrequency;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(now);
}

export function playClickSound() {
  playTone(660, 0.07, "triangle", 0.12);
}

export function playFootstepSound() {
  playNoiseBurst(0.05, 0.05, 500);
}

export function playPickupSound() {
  playTone(880, 0.12, "sine", 0.16);
  setTimeout(() => playTone(1320, 0.16, "sine", 0.14), 70);
}

export function playUnlockSound() {
  playTone(220, 0.1, "square", 0.1);
  setTimeout(() => playNoiseBurst(0.12, 0.16, 1800), 80);
  setTimeout(() => playTone(440, 0.14, "triangle", 0.14), 160);
}

export function playSoakSound() {
  // a soft glug as the oil climbs the cotton wick
  playTone(320, 0.18, "sine", 0.12, 180);
  setTimeout(() => playNoiseBurst(0.12, 0.06, 700), 90);
  setTimeout(() => playTone(520, 0.14, "sine", 0.1), 190);
}

export function playWinchSound() {
  // rope creak and drum clicks while the winch works
  playNoiseBurst(0.3, 0.1, 600);
  [0, 140, 280, 420].forEach((delay) =>
    setTimeout(() => playTone(180, 0.07, "square", 0.07), delay)
  );
  setTimeout(() => playTone(392, 0.16, "triangle", 0.12), 520);
}

export function playFlagSound() {
  // cloth snapping in the dawn breeze as the signal flag climbs the mast
  playNoiseBurst(0.22, 0.12, 1400);
  [0, 130, 260].forEach((delay) =>
    setTimeout(() => playNoiseBurst(0.09, 0.08, 1800), delay)
  );
  setTimeout(() => playTone(587, 0.2, "triangle", 0.1), 380);
}

export function playHarbourBellSound() {
  // Mira's harbour bell: the sailing chit is stamped, the channel is open
  playTone(880, 0.5, "sine", 0.12);
  playTone(1318, 0.35, "sine", 0.06);
  setTimeout(() => playTone(880, 0.5, "sine", 0.1), 260);
}

export function playIgniteSound() {
  playNoiseBurst(0.7, 0.22, 900);
  setTimeout(() => playTone(523, 0.3, "sine", 0.14), 200);
  setTimeout(() => playTone(784, 0.4, "sine", 0.14), 380);
}

export function playFerryHornSound() {
  playTone(146, 0.9, "sawtooth", 0.1, 138);
  playTone(220, 0.9, "triangle", 0.08, 208);
}

export function playWinJingle() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((note, index) => setTimeout(() => playTone(note, 0.35, "sine", 0.16), index * 160));
}

function startAmbientWaves() {
  if (!audioContext || ambientStarted) return;
  ambientStarted = true;
  const length = audioContext.sampleRate * 3;
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 2.4;
  }
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = audioContext.createGain();
  gain.gain.value = 0.05;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start();
}
